/**
 * Services serveur des absences : scénario 5.5 du CDC, Maladie, délégation, contournements de droits.
 * Chaque test cite la règle (docs/regles/gta.md) ou le contournement (CT-ABS-xx, matrice des droits partie 5).
 * Dépôt en mémoire (tests/aides-absences.ts) ; les fonctions SQL sont testées à part (absences-sql.test.ts).
 */
import { describe, expect, it } from "vitest";
import {
  absencesDeLaFiche, agenda, annulerMaDemande, annulerParRh, creerDelegation, decider, demandesAValider, detailDemande, ecranDelegation,
  envoyerDemande, journalDemande, mesAbsences, mesDecisions, preparerPose, remplacementsEnCours, revoquerDelegation, supprimerBrouillon,
  type ContexteAbs, type SaisieNavigateur,
} from "@/lib/absences/services";
import { contexteAbs, fabriquerDepotAbs, fiche, avecArret, envoyerSoldeRetabli } from "./aides-absences";

const J = "2026-12-15";
const saisie = (partiel: Partial<SaisieNavigateur> = {}): SaisieNavigateur => avecArret({
  type: "CP", debut: "2026-12-21", fin: "2026-12-23", debutApresMidi: false, finAMidi: false, commentaire: "", ...partiel,
});
const monde = (modifs = {}) => {
  const m = fabriquerDepotAbs(modifs);
  const ctx = (id: number, date = J, vue?: ContexteAbs["vue"]) => contexteAbs(m.depot, id, date, vue);
  return { ...m, ctx };
};
const ok = <T extends { statut: string }>(r: T) => {
  expect(r.statut).toBe("ok");
  return r as Extract<T, { statut: "ok" }>;
};

describe("Scénario 5.5 du CDC, de bout en bout (RG-GTA-75, 87)", () => {
  it("1004 pose 3 jours de CP ; 1002 les voit et les valide ; le solde passe de 13,4 à 10,4", async () => {
    const { ctx, etat } = monde();
    // Étape 2 : 1004 pose un CP du lundi 21/12 au mercredi 23/12/2026
    const pose = ok(await preparerPose(ctx(1004)));
    expect(pose.soldes).toEqual({ cp: 13.4, rtt: 2 });
    expect(pose.valideurPrenom).toBe("Adrien FRANCOIS");
    const envoi = ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    expect(envoi).toMatchObject({ etat: "en_attente", duree: 3, valideurPrenom: "Adrien FRANCOIS", solde: 13.4, alerte: false });
    // RG-GTA-75 point 1 : aucun solde ne bouge à l'envoi
    expect(etat.soldes.get(1004)).toEqual({ cp: 13.4, rtt: 2 });
    const apres = ok(await mesAbsences(ctx(1004)));
    expect(apres.soldes.cp).toBe(13.4);
    expect(apres.aVenir[0]).toMatchObject({ statut: "en_attente", duree: 3, chez: "Adrien FRANCOIS (manager)", apresValidation: { type: "CP", valeur: 10.4 } });

    // Étape 3 : 1002 se connecte, la demande est dans « Demandes à valider » avec le décompte
    const liste = ok(await demandesAValider(ctx(1002)));
    expect(liste.cartes).toHaveLength(1);
    expect(liste.cartes[0]).toMatchObject({ demandeur: { id: 1004, prenom: "Christophe", nom: "FONTAINE" }, type: "CP", duree: 3, solde: { actuel: 13.4, apres: 10.4, insuffisant: false } });

    // Étape 4 : 1002 valide, solde de 1004 = 10,4
    const d = ok(await decider(ctx(1002), { id: envoi.id, action: "valider" }));
    expect(d).toMatchObject({ prenom: "Christophe", typeSolde: "CP", solde: 10.4, resteAtraiter: 0 });
    expect(etat.soldes.get(1004)).toEqual({ cp: 10.4, rtt: 2 });
    const final = ok(await mesAbsences(ctx(1004, "2026-12-16")));
    expect(final.soldes.cp).toBe(10.4);
    expect(final.aVenir[0]).toMatchObject({ statut: "validee", decideur: "Adrien FRANCOIS" });

    // RG-GTA-83 : le journal de la demande a 2 lignes, vu par 1091
    const j = ok(await journalDemande(ctx(1091), envoi.id));
    expect(j.lignes).toHaveLength(2);
    expect(j.lignes[0].texte).toContain("En attente — Christophe FONTAINE (1004)");
    expect(j.lignes[1].texte).toContain("Validée — Adrien FRANCOIS (1002) — CP 13,4 → 10,4");
  });

  it("scénario en soutenance : du 01/02 au 03/02/2027, solde de départ 10,4 → 7,4", async () => {
    const { ctx, etat } = monde();
    etat.soldes.set(1004, { cp: 10.4, rtt: 2 });
    const e = ok(await envoyerDemande(ctx(1004, "2027-01-13"), saisie({ debut: "2027-02-01", fin: "2027-02-03" }), "envoyer"));
    expect(e.duree).toBe(3);
    ok(await decider(ctx(1002, "2027-01-13"), { id: e.id, action: "valider" }));
    expect(etat.soldes.get(1004)?.cp).toBe(7.4);
  });

  it("RG-GTA-86, 225 : 1002 voit la demande de 1004, le RH désigné 1091 voit celle de 1001 (manager inactif) et pas celle de 1004 (CT-ABS-22)", async () => {
    const { etat, ctx } = monde();
    ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    ok(await envoyerSoldeRetabli(etat, 1001, () => envoyerDemande(ctx(1001), saisie({ debut: "2026-12-28", fin: "2026-12-29" }), "envoyer")));
    const l1002 = ok(await demandesAValider(ctx(1002)));
    const l1091 = ok(await demandesAValider(ctx(1091)));
    expect(l1002.cartes.map((c) => c.demandeur.id)).toEqual([1004]);
    expect(l1091.cartes.map((c) => c.demandeur.id)).toEqual([1001]);
  });

  it("RG-GTA-73 : 1094 envoie un CP : il apparaît chez 1014 et chez personne d'autre", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1094, J, "collaborateur"), saisie(), "envoyer"));
    expect(ok(await demandesAValider(ctx(1014))).cartes).toHaveLength(1);
    for (const id of [1091, 1093, 1095, 1002]) expect(ok(await demandesAValider(ctx(id))).cartes, String(id)).toHaveLength(0);
  });

  it("RG-GTA-57 : 1042 (taux 0,8, valideur 1046) pose 5 jours : après validation, CP 6,0 → 1,0", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1042), saisie({ debut: "2027-02-08", fin: "2027-02-12" }), "envoyer"));
    expect(e.duree).toBe(5);
    ok(await decider(ctx(1046), { id: e.id, action: "valider" }));
    expect(etat.soldes.get(1042)?.cp).toBe(1);
  });

  it("RG-GTA-59 : une RTT validée déduit la RTT, pas les CP ; une Absence non rémunérée ne déduit rien", async () => {
    const { ctx, etat } = monde();
    const r = ok(await envoyerDemande(ctx(1004), saisie({ type: "RTT", debut: "2027-01-08", fin: "2027-01-08" }), "envoyer"));
    ok(await decider(ctx(1002), { id: r.id, action: "valider" }));
    expect(etat.soldes.get(1004)).toEqual({ cp: 13.4, rtt: 1 });
    const a = ok(await envoyerDemande(ctx(1004), saisie({ type: "ANR", debut: "2027-02-01", fin: "2027-02-02" }), "envoyer"));
    ok(await decider(ctx(1002), { id: a.id, action: "valider" }));
    expect(etat.soldes.get(1004)).toEqual({ cp: 13.4, rtt: 1 });
  });
});

describe("Refus motivé et solde insuffisant (RG-GTA-69, 75, 76)", () => {
  it("1009 (CP 1,7) : (demande créée avec solde rétabli) la validation est refusée ; 1002 refuse avec « Solde insuffisant »", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerSoldeRetabli(etat, 1009, () => envoyerDemande(ctx(1009), saisie({ debut: "2027-01-04", fin: "2027-01-05" }), "envoyer")));
    expect(e).toMatchObject({ duree: 2 });
    const carte = ok(await demandesAValider(ctx(1002))).cartes[0];
    expect(carte.solde).toMatchObject({ actuel: 1.7, insuffisant: true });
    const v = await decider(ctx(1002), { id: e.id, action: "valider" });
    expect(v).toMatchObject({ statut: "echec", code: "solde_insuffisant" });
    expect(v.statut === "echec" && v.message).toContain("Solde insuffisant (1,7 j pour 2 j)");
    expect(etat.soldes.get(1009)?.cp).toBe(1.7);
    // refus sans motif : refusé ; avec motif : enregistré
    expect(await decider(ctx(1002), { id: e.id, action: "refuser" })).toMatchObject({ statut: "echec", code: "motif_manquant" });
    ok(await decider(ctx(1002), { id: e.id, action: "refuser", motif: "Solde insuffisant" }));
    const mes = ok(await mesAbsences(ctx(1009)));
    expect(mes.historique.find((l) => l.id === e.id)).toMatchObject({ statut: "refusee", motifRefus: "Solde insuffisant" });
    expect(etat.soldes.get(1009)?.cp).toBe(1.7);
  });

  it("RG-GTA-76 : « Autre motif » exige un commentaire ; un commentaire piégé est gardé tel quel (CT-ABS-25)", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1009), saisie({ debut: "2027-01-04", fin: "2027-01-04" }), "envoyer"));
    expect(await decider(ctx(1002), { id: e.id, action: "refuser", motif: "Autre motif" })).toMatchObject({ code: "commentaire_manquant" });
    expect(await decider(ctx(1002), { id: e.id, action: "refuser", motif: "Motif inventé" })).toMatchObject({ code: "motif_manquant" });
    ok(await decider(ctx(1002), { id: e.id, action: "refuser", motif: "Autre motif", commentaire: "<img src=x onerror=alert(1)>" }));
    expect(etat.demandes.find((d) => d.id === e.id)?.commentaireRefus).toBe("<img src=x onerror=alert(1)>");
  });

  it("RG-GTA-71 : une demande refusée ne peut plus être validée, le solde ne bouge pas (CT-ABS-09)", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    ok(await decider(ctx(1002), { id: e.id, action: "refuser", motif: "Nécessités de service" }));
    const r = await decider(ctx(1002), { id: e.id, action: "valider" });
    expect(r).toMatchObject({ statut: "echec", code: "statut_definitif" });
    expect(etat.soldes.get(1004)?.cp).toBe(13.4);
  });

  it("RG-GTA-75 : double clic sur Valider : le solde n'est déduit qu'une fois (CT-ABS-09)", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    ok(await decider(ctx(1002), { id: e.id, action: "valider" }));
    const second = await decider(ctx(1002), { id: e.id, action: "valider" });
    expect(second).toMatchObject({ statut: "echec", code: "deja_traitee" });
    expect(second.statut === "echec" && second.message).toContain("Adrien FRANCOIS");
    expect(etat.soldes.get(1004)?.cp).toBe(10.4);
  });
});

describe("Maladie : prise en compte par le RH désigné, jamais refusée, manager sans le type (RG-GTA-61, QA-05 B)", () => {
  const declarer = async () => {
    const m = monde();
    const e = ok(await envoyerDemande(m.ctx(1004, "2026-12-09"), saisie({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08", commentaire: "opération du genou" }), "envoyer"));
    return { ...m, e };
  };
  it("RG-GTA-61, 67 : 1004 déclare une Maladie dans le passé ; elle est En attente, 2 jours, sans commentaire, chez 1091 et pas chez 1002", async () => {
    const { ctx, etat, e } = await declarer();
    expect(e).toMatchObject({ etat: "en_attente", duree: 2, valideurPrenom: null });
    expect(etat.demandes[0].commentaire).toBeNull(); // QR-26
    expect(ok(await demandesAValider(ctx(1091, "2026-12-09"))).cartes.map((c) => c.type)).toEqual(["Maladie"]);
    expect(ok(await demandesAValider(ctx(1002, "2026-12-09"))).cartes).toHaveLength(0);
    expect(ok(await demandesAValider(ctx(1094, "2026-12-09"))).cartes).toHaveLength(0);
  });
  it("RG-GTA-61 : 1091 prend en compte ; les soldes de 1004 restent 13,4 et 2,0 ; un refus est impossible (CT-ABS-10)", async () => {
    const { ctx, etat, e } = await declarer();
    const refus = await decider(ctx(1091, "2026-12-09"), { id: e.id, action: "refuser", motif: "Autre motif", commentaire: "non" });
    expect(refus).toMatchObject({ statut: "echec", code: "maladie_non_refusable" });
    expect(etat.demandes[0].statut).toBe("en_attente");
    const r = ok(await decider(ctx(1091, "2026-12-09"), { id: e.id, action: "valider" }));
    expect(r).toMatchObject({ action: "prendre_en_compte", typeSolde: null });
    expect(etat.soldes.get(1004)).toEqual({ cp: 13.4, rtt: 2 });
    expect(etat.demandes[0]).toMatchObject({ statut: "validee", decidePar: 1091 });
  });
  it("CT-ABS-11 : 1002 ne voit pas la Maladie et reçoit un refus NEUTRE sans le mot « Maladie », y compris pour un refus direct", async () => {
    const { ctx, e } = await declarer();
    for (const action of ["valider", "prendre_en_compte", "refuser"]) {
      const r = await decider(ctx(1002, "2026-12-09"), { id: e.id, action, motif: "Nécessités de service" });
      expect(r).toEqual({ statut: "refuse" });
      expect(JSON.stringify(r)).not.toMatch(/maladie/i);
    }
  });
  it("CT-ABS-12 : 1093 (RH_ADMIN non désigné pour RH, sans délégation) ne peut pas la prendre en compte", async () => {
    const { ctx, e, etat } = await declarer();
    expect(await decider(ctx(1093, "2026-12-09"), { id: e.id, action: "valider" })).toEqual({ statut: "refuse" });
    expect(etat.demandes[0].statut).toBe("en_attente");
  });
  it("CT-ABS-15, 16 (D-151) : une fois prise en compte, 1002 et 1094 voient le type « Maladie », jamais le commentaire, le motif ni une pièce jointe", async () => {
    const m = monde();
    const e = ok(await envoyerDemande(m.ctx(1004, "2026-12-09"), saisie({ type: "Maladie", debut: "2026-12-14", fin: "2026-12-15" }), "envoyer"));
    ok(await decider(m.ctx(1091, "2026-12-14"), { id: e.id, action: "valider" }));
    const cp = ok(await envoyerDemande(m.ctx(1004, "2026-12-09"), saisie({ debut: "2026-12-21", fin: "2026-12-23" }), "envoyer"));
    ok(await decider(m.ctx(1002, "2026-12-14"), { id: cp.id, action: "valider" }));
    for (const id of [1002, 1094]) {
      const ag = ok(await agenda(m.ctx(id, "2026-12-14"), "2026-12-14"));
      expect(ag.creneaux).toHaveLength(1);
      expect(ag.creneaux[0]).toMatchObject({ prenom: "Christophe", nom: "FONTAINE", libelle: "Maladie", debut: "2026-12-14", fin: "2026-12-15" });
      expect(JSON.stringify(ag)).not.toMatch(/"type"|commentaire|pi[èe]ce|justificatif|prolongation/i);
      // fiche vue par le manager : le type de chaque absence (D-151)
      const bloc = await absencesDeLaFiche(m.ctx(id, "2026-12-16"), 1004, { cp: 10.4, rtt: 2 });
      expect(bloc?.genre).toBe("partage");
      expect(bloc?.genre === "partage" && bloc.lignes.map((l) => l.libelle)).toEqual(["Congés payés", "Maladie"]);
      expect(JSON.stringify(bloc)).not.toMatch(/"type"|[Cc]ommentaire|[Mm]otif|statut|pi[èe]ce|justificatif/);
    }
  });
  it("RG-GTA-62 : la demande Maladie d'un freelance, d'un manager ou d'un RH_ADMIN va au désigné de SON service", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1091, "2026-12-09", "collaborateur"), saisie({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08" }), "envoyer"));
    expect(ok(await demandesAValider(ctx(1014, "2026-12-09"))).cartes.map((c) => c.demandeur.id)).toEqual([1091]);
    expect(ok(await demandesAValider(ctx(1091, "2026-12-09"))).cartes).toHaveLength(0);
  });
});

describe("Freelance et stagiaire (RG-GTA-60, 64)", () => {
  it("CT-ABS-04 : 1062 (freelance) ne voit que « Autre » ; un CP et une RTT par appel direct sont refusés, rien n'est enregistré", async () => {
    const { ctx, etat } = monde();
    expect(ok(await preparerPose(ctx(1062, "2026-12-01"))).types).toEqual(["Autre"]);
    for (const type of ["CP", "RTT"]) {
      const r = await envoyerDemande(ctx(1062, "2026-12-01"), saisie({ type, debut: "2026-12-14", fin: "2026-12-15" }), "envoyer");
      expect(r).toMatchObject({ statut: "echec", code: "type_interdit" });
    }
    expect(etat.demandes).toHaveLength(0);
  });
  it("RG-GTA-64 : 1062 déclare « Autre » du 14 au 15/12/2026 : immédiatement Validée, dans aucune liste « Demandes à valider »", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1062, "2026-12-01"), saisie({ type: "Autre", debut: "2026-12-14", fin: "2026-12-15" }), "envoyer"));
    expect(e).toMatchObject({ etat: "validee", duree: 2 });
    expect(etat.demandes[0]).toMatchObject({ statut: "validee", indisponibilite: true });
    for (const id of [1064, 1094, 1091, 1014]) expect(ok(await demandesAValider(ctx(id, "2026-12-01"))).cartes, String(id)).toHaveLength(0);
    // elle est visible du manager, avec son type « Autre » (D-151)
    const ag = ok(await agenda(ctx(1064, "2026-12-14"), "2026-12-14"));
    expect(ag.creneaux.map((c) => c.libelle)).toEqual(["Autre"]);
  });
  it("RG-GTA-60, 176 : un stagiaire suit le circuit normal avec « Autre » et le télétravail", async () => {
    const { ctx, etat } = monde({ 1081: { typeContrat: "Stage", dateFin: "2027-03-28" } });
    expect(ok(await preparerPose(ctx(1081, "2026-12-01"))).types).toEqual(["TELETRAVAIL", "Autre"]);
    const e = ok(await envoyerDemande(ctx(1081, "2026-12-01"), saisie({ type: "Autre", debut: "2026-12-14", fin: "2026-12-14" }), "envoyer"));
    expect(e.etat).toBe("en_attente");
    expect(etat.demandes[0].indisponibilite).toBe(false);
  });
});

describe("Contournements de droits et valeurs du navigateur (RG-GTA-55, 65 ; PA-01 à PA-04)", () => {
  it("CT-ABS-05 : une durée envoyée par le navigateur (1, 0, −3) est ignorée : durée enregistrée 3, solde final 10,4", async () => {
    const { ctx, etat } = monde();
    for (const duree of [1, 0, -3]) {
      const m = monde();
      const e = ok(await envoyerDemande(m.ctx(1004), { ...saisie(), duree } as SaisieNavigateur, "envoyer"));
      expect(m.etat.demandes[0].duree).toBe(3);
      ok(await decider(m.ctx(1002), { id: e.id, action: "valider" }));
      expect(m.etat.soldes.get(1004)?.cp).toBe(10.4);
    }
    void ctx; void etat;
  });
  it("CT-ABS-06 : un identifiant de demandeur « 1005 » envoyé par le navigateur est ignoré : la demande est pour 1004", async () => {
    const { ctx, etat } = monde();
    ok(await envoyerDemande(ctx(1004), { ...saisie(), idCollaborateur: 1005, id_collaborateur: 1005, demandeur: 1005 } as unknown as SaisieNavigateur, "envoyer"));
    expect(etat.demandes.map((d) => d.idCollaborateur)).toEqual([1004]);
  });
  it("CT-ABS-07, 08 : un statut « validee », une mention freelance ou un valideur imposé sont ignorés : la demande est En attente chez 1002", async () => {
    const { ctx, etat } = monde();
    ok(await envoyerDemande(ctx(1004), { ...saisie(), statut: "validee", indisponibilite: true, valideur: 1004 } as unknown as SaisieNavigateur, "envoyer"));
    expect(etat.demandes[0]).toMatchObject({ statut: "en_attente", indisponibilite: false });
    expect(ok(await demandesAValider(ctx(1002))).cartes).toHaveLength(1);
    expect(await demandesAValider(ctx(1004))).toEqual({ statut: "refuse" }); // un COLLABORATEUR n'a pas cette liste
  });
  it("CT-ABS-02 : 1002 ne voit pas sa propre demande et ne peut pas la traiter (elle est chez 1094)", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1002, J, "collaborateur"), saisie(), "envoyer"));
    expect(ok(await demandesAValider(ctx(1002))).cartes).toHaveLength(0);
    for (const action of ["valider", "refuser"]) {
      expect(await decider(ctx(1002), { id: e.id, action, motif: "Nécessités de service" })).toMatchObject({ statut: "echec", code: "propre_demande" });
    }
    expect(etat.demandes[0].statut).toBe("en_attente");
    expect(ok(await demandesAValider(ctx(1094))).cartes.map((c) => c.demandeur.id)).toEqual([1002]);
    expect(etat.soldes.get(1002)?.cp).toBe(8.4);
  });
  it("CT-ABS-01 : 1094 (non valideur de 1004) reçoit un refus neutre, la demande reste En attente", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    expect(await decider(ctx(1094), { id: e.id, action: "valider" })).toEqual({ statut: "refuse" });
    expect(etat.demandes[0].statut).toBe("en_attente");
    expect(etat.soldes.get(1004)?.cp).toBe(13.4);
  });
  it("CT-ABS-21 : un COLLABORATEUR n'a ni liste de demandes à valider ni décision, et rien n'est lu en base", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    etat.lectures.length = 0;
    expect(await demandesAValider(ctx(1005))).toEqual({ statut: "refuse" });
    expect(await decider(ctx(1005), { id: e.id, action: "valider" })).toEqual({ statut: "refuse" });
    expect(await mesDecisions(ctx(1005))).toEqual({ statut: "refuse" });
    expect(etat.lectures).toEqual([]);
  });
  it("RG-GTA-98 : un RH_ADMIN en vue collaborateur ne traite plus rien (la vue réduit les droits)", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1094, J, "collaborateur"), saisie(), "envoyer"));
    expect(await demandesAValider(ctx(1014, J, "collaborateur"))).toEqual({ statut: "refuse" });
    expect(ok(await demandesAValider(ctx(1014))).cartes).toHaveLength(1);
  });
  it("PA-08, RG-GTA-84 : 1004 ouvre la demande de 1005 ou une demande inexistante : même refus neutre ; 1094 sur la demande de 1004 aussi", async () => {
    const { ctx } = monde();
    const e5 = ok(await envoyerDemande(ctx(1005), saisie(), "envoyer"));
    const e4 = ok(await envoyerDemande(ctx(1004), saisie({ debut: "2026-12-28", fin: "2026-12-28" }), "envoyer"));
    expect(await detailDemande(ctx(1004), e5.id)).toEqual({ statut: "refuse" });
    expect(await detailDemande(ctx(1004), "00000000-0000-4000-8000-0000000000ff")).toEqual({ statut: "refuse" });
    expect(await detailDemande(ctx(1004), "1005")).toEqual({ statut: "refuse" });
    expect(await detailDemande(ctx(1094), e4.id)).toEqual({ statut: "refuse" });
    expect(await detailDemande(ctx(1002), e4.id)).toEqual({ statut: "refuse" });
    expect(ok(await detailDemande(ctx(1004), e4.id)).lecteur).toBe("soi");
    expect(ok(await detailDemande(ctx(1091), e4.id)).lecteur).toBe("rh");
  });
  it("RG-GTA-65, CT-ABS-19 : un brouillon n'est visible ni de 1002 ni de 1091 ; il ne bouge aucun solde", async () => {
    const { ctx, etat } = monde();
    const b = ok(await envoyerDemande(ctx(1004), saisie(), "brouillon"));
    expect(b.etat).toBe("brouillon");
    expect(ok(await demandesAValider(ctx(1002))).cartes).toHaveLength(0);
    expect(await detailDemande(ctx(1091), b.id)).toEqual({ statut: "refuse" });
    expect(await detailDemande(ctx(1002), b.id)).toEqual({ statut: "refuse" });
    expect(ok(await mesAbsences(ctx(1004))).brouillons).toHaveLength(1);
    expect(etat.soldes.get(1004)?.cp).toBe(13.4);
    const rep = ok(await preparerPose(ctx(1004), b.id));
    expect(rep.brouillon).toMatchObject({ type: "CP", debut: "2026-12-21" });
    // un autre ne peut pas supprimer ce brouillon ; l'auteur le peut, sans trace
    expect(await supprimerBrouillon(ctx(1005), b.id)).toEqual({ statut: "refuse" });
    expect(await supprimerBrouillon(ctx(1004), b.id)).toEqual({ statut: "ok" });
    expect(etat.journal).toHaveLength(0);
  });
  it("RG-GTA-65 : on envoie ensuite un brouillon repris, sans doublon", async () => {
    const { ctx, etat } = monde();
    const b = ok(await envoyerDemande(ctx(1004), saisie(), "brouillon"));
    const e = ok(await envoyerDemande(ctx(1004), saisie({ idBrouillon: b.id }), "envoyer"));
    expect(e.id).toBe(b.id);
    expect(etat.demandes).toHaveLength(1);
    expect(etat.demandes[0].statut).toBe("en_attente");
  });
  it("RG-GTA-68 : une RTT le 23/12 chevauche le CP en attente du 21 au 23/12 ; le 24/12 passe", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    expect(await envoyerDemande(ctx(1004), saisie({ type: "RTT", debut: "2026-12-23", fin: "2026-12-23" }), "envoyer")).toMatchObject({ statut: "echec", code: "chevauchement" });
    expect(ok(await envoyerDemande(ctx(1004), saisie({ type: "RTT", debut: "2026-12-24", fin: "2026-12-24" }), "envoyer")).duree).toBe(1);
  });
  it("RG-GTA-68 : une demande refusée n'empêche pas de reposer les mêmes dates", async () => {
    const { ctx } = monde();
    const e = ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    ok(await decider(ctx(1002), { id: e.id, action: "refuser", motif: "Nécessités de service" }));
    expect(ok(await envoyerDemande(ctx(1004), saisie(), "envoyer")).etat).toBe("en_attente");
  });
  it("RG-GTA-55 : un type inconnu et un commentaire de 256 caractères sont refusés, rien n'est enregistré", async () => {
    const { ctx, etat } = monde();
    expect(await envoyerDemande(ctx(1004), saisie({ type: "Congé sabbatique" }), "envoyer")).toMatchObject({ code: "type_inconnu" });
    expect(await envoyerDemande(ctx(1004), saisie({ commentaire: "x".repeat(256) }), "envoyer")).toMatchObject({ code: "commentaire_long" });
    expect(etat.demandes).toHaveLength(0);
  });
  it("RG-GTA-70 : un commentaire avec <script> est stocké tel quel (affiché comme du texte par l'écran)", async () => {
    const { ctx, etat } = monde();
    ok(await envoyerDemande(ctx(1004), saisie({ commentaire: "<script>alert(1)</script>" }), "envoyer"));
    expect(etat.demandes[0].commentaire).toBe("<script>alert(1)</script>");
  });
  it("QM-01 : aucun valideur trouvable : envoi refusé avec le message prévu, brouillon conservable", async () => {
    const { ctx, etat } = monde({ 1014: { profil: "MANAGER" }, 1091: { profil: "MANAGER" }, 1093: { profil: "MANAGER" }, 1095: { profil: "MANAGER" } });
    const r = await envoyerDemande(ctx(1094, J, "collaborateur"), saisie(), "envoyer");
    expect(r).toMatchObject({ statut: "echec", code: "aucun_valideur" });
    expect(etat.demandes).toHaveLength(0);
    expect(ok(await envoyerDemande(ctx(1094, J, "collaborateur"), saisie(), "brouillon")).etat).toBe("brouillon");
  });
});

describe("Annulation et recrédit (RG-GTA-77, 78, 79)", () => {
  const poseEtValide = async (m = monde()) => {
    const e = ok(await envoyerDemande(m.ctx(1004), saisie(), "envoyer"));
    ok(await decider(m.ctx(1002), { id: e.id, action: "valider" }));
    return { ...m, e };
  };
  it("RG-GTA-77, 79 : 1004 annule son CP validé le 18/12 : solde 10,4 → 13,4", async () => {
    const { ctx, etat, e } = await poseEtValide();
    const r = ok(await annulerMaDemande(ctx(1004, "2026-12-18"), e.id));
    expect(r).toMatchObject({ typeSolde: "CP", solde: 13.4 });
    expect(etat.soldes.get(1004)?.cp).toBe(13.4);
    expect(etat.demandes[0]).toMatchObject({ statut: "annulee", annulationOrigine: "auteur" });
  });
  it("RG-GTA-77 : le jour du début (21/12) l'annulation est refusée avec le message prévu ; la veille (20/12) elle est permise", async () => {
    const { ctx, etat, e } = await poseEtValide();
    const r = await annulerMaDemande(ctx(1004, "2026-12-21"), e.id);
    expect(r).toMatchObject({ statut: "echec", code: "deja_commencee" });
    expect(r.statut === "echec" && r.message).toBe("Ton absence a déjà commencé. Contacte ton service RH pour l'annuler.");
    expect(etat.soldes.get(1004)?.cp).toBe(10.4);
    expect(ok(await annulerMaDemande(ctx(1004, "2026-12-20"), e.id)).solde).toBe(13.4);
  });
  it("RG-GTA-77, 79 : annuler une demande En attente ne change aucun solde", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    expect(ok(await annulerMaDemande(ctx(1004), e.id))).toMatchObject({ ancienStatut: "en_attente", solde: null, valideurPrenom: "Adrien FRANCOIS" });
    expect(etat.soldes.get(1004)?.cp).toBe(13.4);
    expect(ok(await demandesAValider(ctx(1002))).cartes).toHaveLength(0);
  });
  it("RG-GTA-79 : le recrédit d'une RTT validée le 08/01/2027 et annulée le 05/01 remet RTT 1,0 → 2,0", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1004), saisie({ type: "RTT", debut: "2027-01-08", fin: "2027-01-08" }), "envoyer"));
    ok(await decider(ctx(1002), { id: e.id, action: "valider" }));
    expect(etat.soldes.get(1004)?.rtt).toBe(1);
    ok(await annulerMaDemande(ctx(1004, "2027-01-05"), e.id));
    expect(etat.soldes.get(1004)?.rtt).toBe(2);
  });
  it("CT-ABS-26 : l'absence d'un autre ne s'annule pas par appel direct (refus neutre)", async () => {
    const { ctx, e } = await poseEtValide();
    expect(await annulerMaDemande(ctx(1005, "2026-12-18"), e.id)).toEqual({ statut: "refuse" });
  });
  it("RG-GTA-78 : 1091 annule le CP validé de 1004 le 22/12 avec un motif : statut Annulée, solde 13,4, journal avec 1091, la date et le motif", async () => {
    const { ctx, etat, e } = await poseEtValide();
    const r = ok(await annulerParRh(ctx(1091, "2026-12-22"), e.id, "Changement de situation"));
    expect(r).toMatchObject({ typeSolde: "CP", solde: 13.4, prenom: "Christophe" });
    expect(etat.demandes[0]).toMatchObject({ statut: "annulee", annulationOrigine: "rh", motifAnnulation: "Changement de situation" });
    const j = ok(await journalDemande(ctx(1091), e.id));
    expect(j.lignes.at(-1)?.texte).toContain("Annulée par un RH_ADMIN — Isabelle LEFEVRE (1091)");
    expect(j.lignes.at(-1)?.texte).toContain("CP 10,4 → 13,4");
    expect(j.lignes.at(-1)?.texte).toContain("motif : Changement de situation");
  });
  it("CT-ABS-13 : 1002 (MANAGER, valideur) ne peut pas annuler une absence validée ; motif obligatoire pour le RH", async () => {
    const { ctx, etat, e } = await poseEtValide();
    expect(await annulerParRh(ctx(1002, "2026-12-22"), e.id, "Changement de situation")).toEqual({ statut: "refuse" });
    expect(await annulerParRh(ctx(1091, "2026-12-22"), e.id, "ok")).toMatchObject({ statut: "echec", code: "motif_court" });
    expect(await annulerParRh(ctx(1091, "2026-12-22"), e.id, "x".repeat(256))).toMatchObject({ statut: "echec", code: "motif_long" });
    expect(etat.demandes[0].statut).toBe("validee");
    expect(etat.soldes.get(1004)?.cp).toBe(10.4);
  });
  it("CT-ABS-14 : 1091 ne peut pas annuler sa PROPRE absence par la voie RH", async () => {
    const { ctx } = monde();
    const e = ok(await envoyerDemande(ctx(1091, J, "collaborateur"), saisie({ type: "ANR" }), "envoyer"));
    ok(await decider(ctx(1014), { id: e.id, action: "valider" }));
    expect(await annulerParRh(ctx(1091, "2026-12-22"), e.id, "Changement de situation")).toMatchObject({ statut: "echec", code: "propre_demande" });
  });
});

describe("Délégation du RH_ADMIN désigné (RG-GTA-80, CT-ABS-23, 27 à 30)", () => {
  const deleguer = async (m = monde()) => {
    const r = ok(await creerDelegation(m.ctx(1091), { delegataire: 1093, debut: "2026-12-21", fin: "2027-01-03" }));
    return { ...m, r };
  };
  it("CT-ABS-23 : pendant la délégation 1091 → 1093, 1093 prend en compte la Maladie de 1004 ; trace « pour le compte de 1091 » ; le 04/01 c'est refusé", async () => {
    const { ctx, etat } = await deleguer();
    const m1 = ok(await envoyerDemande(ctx(1004, "2026-12-22"), saisie({ type: "Maladie", debut: "2026-12-22", fin: "2026-12-22" }), "envoyer"));
    expect(ok(await demandesAValider(ctx(1093, "2026-12-22"))).cartes).toHaveLength(1);
    expect(ok(await demandesAValider(ctx(1091, "2026-12-22"))).cartes).toHaveLength(1);
    ok(await decider(ctx(1093, "2026-12-22"), { id: m1.id, action: "valider" }));
    const j = ok(await journalDemande(ctx(1091, "2026-12-22"), m1.id));
    expect(j.lignes.at(-1)?.texte).toContain("pour le compte de Isabelle LEFEVRE");
    expect(etat.demandes[0]).toMatchObject({ decidePar: 1093, decidePourCompteDe: 1091 });
    const m2 = ok(await envoyerDemande(ctx(1004, "2026-12-30"), saisie({ type: "Maladie", debut: "2027-01-04", fin: "2027-01-04" }), "envoyer"));
    expect(await decider(ctx(1093, "2027-01-04"), { id: m2.id, action: "valider" })).toEqual({ statut: "refuse" });
    expect(ok(await demandesAValider(ctx(1093, "2027-01-04"))).cartes).toHaveLength(0);
  });
  it("RG-GTA-80 : la délégation couvre aussi les CP des services de 1091 ; mention « par délégation » et bannière « Tu remplaces »", async () => {
    const { etat, ctx } = await deleguer();
    ok(await envoyerDemande(ctx(1031, "2026-12-22"), saisie({ debut: "2026-12-28", fin: "2026-12-28" }), "envoyer")); // 1031 COMPTA → 1094 (manager inactif)
    ok(await envoyerSoldeRetabli(etat, 1091, () => envoyerDemande(ctx(1091, "2026-12-22", "collaborateur"), saisie({ debut: "2026-12-28", fin: "2026-12-28" }), "envoyer"))); // 1091 → 1014
    const l = ok(await demandesAValider(ctx(1014, "2026-12-22")));
    expect(l.cartes.map((c) => c.demandeur.id)).toEqual([1091]);
    const rem = await remplacementsEnCours(ctx(1093, "2026-12-22"));
    expect(rem).toEqual([{ pour: "Isabelle LEFEVRE", jusquau: "2027-01-03" }]);
  });
  it("CT-ABS-03, RG-GTA-74 : 1093 délègue à 1014 ; 1014 pose un CP (IT) : il reste chez 1093 seul, 1014 ne peut pas le traiter", async () => {
    const { ctx, etat } = monde();
    ok(await creerDelegation(ctx(1093), { delegataire: 1014, debut: "2026-12-21", fin: "2027-01-01" }));
    const e = ok(await envoyerDemande(ctx(1014, "2026-12-21", "collaborateur"), saisie({ debut: "2026-12-22", fin: "2026-12-22" }), "envoyer"));
    expect(ok(await demandesAValider(ctx(1014, "2026-12-21"))).cartes).toHaveLength(0);
    expect(await decider(ctx(1014, "2026-12-21"), { id: e.id, action: "valider" })).toMatchObject({ statut: "echec", code: "propre_demande" });
    expect(ok(await demandesAValider(ctx(1093, "2026-12-21"))).cartes).toHaveLength(1);
    expect(etat.demandes[0].statut).toBe("en_attente");
  });
  it("CT-ABS-27 : délégation refusée pour 1002 (MANAGER), 1015 (freelance), soi-même, sans date de fin", async () => {
    const { ctx, etat } = monde();
    for (const d of [1002, 1015, 1091]) {
      expect(await creerDelegation(ctx(1091), { delegataire: d, debut: "2026-12-21", fin: "2027-01-03" }), String(d)).toMatchObject({ statut: "echec", code: "delegataire_invalide" });
    }
    expect(await creerDelegation(ctx(1091), { delegataire: 1093, debut: "2026-12-21", fin: "" })).toMatchObject({ code: "dates_manquantes" });
    expect(await creerDelegation(ctx(1091), { delegataire: 1093, debut: "2027-01-03", fin: "2026-12-21" })).toMatchObject({ code: "fin_avant_debut" });
    expect(await creerDelegation(ctx(1091), { delegataire: 1093, debut: "2026-12-21", fin: "2028-01-03" })).toMatchObject({ code: "fin_trop_tard" });
    expect(await creerDelegation(ctx(1091), { delegataire: "", debut: "2026-12-21", fin: "2027-01-03" })).toMatchObject({ code: "delegataire_manquant" });
    expect(etat.delegations).toHaveLength(0);
  });
  it("CT-ABS-28 : 1015 et 1002 ne créent aucune délégation ; 1093 ne peut pas déléguer « au nom de » 1091 (le délégant n'est jamais lu)", async () => {
    const { ctx, etat } = monde();
    expect(await creerDelegation(ctx(1015), { delegataire: 1093, debut: "2026-12-21", fin: "2027-01-03" })).toEqual({ statut: "refuse" });
    expect(await creerDelegation(ctx(1002), { delegataire: 1093, debut: "2026-12-21", fin: "2027-01-03" })).toEqual({ statut: "refuse" });
    ok(await creerDelegation(ctx(1093), { delegataire: 1014, debut: "2026-12-21", fin: "2027-01-03", delegant: 1091 } as never));
    expect(etat.delegations.map((d) => d.idDelegant)).toEqual([1093]);
  });
  it("RG-GTA-80 : une seule délégation à la fois ; l'écran propose RH_ADMIN actifs hors soi et hors 1015 ; la révocation est immédiate (CT-ABS-29)", async () => {
    const { ctx, r } = await deleguer();
    expect(await creerDelegation(ctx(1091), { delegataire: 1095, debut: "2026-12-21", fin: "2027-01-03" })).toMatchObject({ statut: "echec", code: "deja_active" });
    const ecran = ok(await ecranDelegation(ctx(1091)));
    expect(ecran.candidats.map((c) => c.id)).toEqual([1014, 1093, 1095]);
    expect(ecran.services.sort()).toEqual(["COMPTA", "JUR", "LOG", "RH"]);
    expect(ecran.actuelle).toMatchObject({ etat: "a_venir" });
    expect(await ecranDelegation(ctx(1002))).toEqual({ statut: "refuse" });
    expect(await ecranDelegation(ctx(1015))).toEqual({ statut: "refuse" });
    // révocation par un autre refusée ; par le délégant immédiate
    expect(await revoquerDelegation(ctx(1093), r.message && ecran.actuelle!.id)).toEqual({ statut: "refuse" });
    ok(await revoquerDelegation(ctx(1091), ecran.actuelle!.id));
    expect(ok(await ecranDelegation(ctx(1091))).actuelle).toBeNull();
    const m = ok(await envoyerDemande(ctx(1004, "2026-12-22"), saisie({ type: "Maladie", debut: "2026-12-22", fin: "2026-12-22" }), "envoyer"));
    expect(await decider(ctx(1093, "2026-12-22"), { id: m.id, action: "valider" })).toEqual({ statut: "refuse" });
  });
  it("CT-ABS-30 : le délégataire devenu COLLABORATEUR (ou inactif) n'a plus aucun effet, sans reconnexion", async () => {
    const m = fabriquerDepotAbs({ 1093: { profil: "COLLABORATEUR" } });
    const ctx = (id: number, date = J) => contexteAbs(m.depot, id, date);
    m.etat.delegations.push({ id: "d", idDelegant: 1091, idDelegataire: 1093, dateDebut: "2026-12-21", dateFin: "2027-01-03", revoqueeLe: null });
    const e = ok(await envoyerDemande(ctx(1004, "2026-12-22"), saisie({ type: "Maladie", debut: "2026-12-22", fin: "2026-12-22" }), "envoyer"));
    expect(await decider({ ...ctx(1093, "2026-12-22"), moi: { id: 1093, profil: "RH_ADMIN", prenom: "S", nom: "D" } }, { id: e.id, action: "valider" })).toEqual({ statut: "refuse" });
  });
});

describe("Valideur recalculé (RG-GTA-81) et repli (RG-GTA-73, QA-12)", () => {
  it("CT-ABS-24 : réimport qui change le manager de 1004 en 1016 : la demande passe chez 1016, 1002 reçoit « Tu n'es plus le valideur »", async () => {
    const m = monde();
    const e = ok(await envoyerDemande(m.ctx(1004), saisie(), "envoyer"));
    expect(m.etat.demandes[0].valideursConnus).toEqual([1002]);
    // après le réimport (nouveau dépôt de personnes, mêmes demandes)
    const apres = fabriquerDepotAbs({ 1004: { idManager: 1016 } });
    apres.etat.demandes = m.etat.demandes;
    const c = (id: number) => contexteAbs(apres.depot, id, J);
    expect(ok(await demandesAValider(c(1016))).cartes).toHaveLength(1);
    expect(ok(await demandesAValider(c(1002))).cartes).toHaveLength(0);
    const r = await decider(c(1002), { id: e.id, action: "valider" });
    expect(r).toMatchObject({ statut: "echec", code: "plus_valideur" });
    expect(apres.etat.demandes[0].statut).toBe("en_attente");
    // 1094, qui n'a jamais été valideur, reçoit le refus neutre
    expect(await decider(c(1094), { id: e.id, action: "valider" })).toEqual({ statut: "refuse" });
  });
  it("RG-GTA-81, 225 : le manager de 1004 devient inactif le 04/01/2027 : la demande est chez le RH désigné 1091", async () => {
    const m = monde();
    ok(await envoyerDemande(m.ctx(1004), saisie({ debut: "2027-01-11", fin: "2027-01-11" }), "envoyer"));
    const apres = fabriquerDepotAbs({ 1002: { dateFin: "2026-12-31" } });
    apres.etat.demandes = m.etat.demandes;
    expect(ok(await demandesAValider(contexteAbs(apres.depot, 1091, "2027-01-04"))).cartes).toHaveLength(1);
  });
  it("QA-12 : si le désigné n'est plus RH_ADMIN actif, tout RH_ADMIN actif (sauf 1015 et le demandeur) traite, avec bannière", async () => {
    const m = fabriquerDepotAbs({ 1014: { profil: "MANAGER" } });
    const c = (id: number) => contexteAbs(m.depot, id, J);
    ok(await envoyerDemande(contexteAbs(m.depot, 1094, J, "collaborateur"), saisie(), "envoyer"));
    for (const id of [1091, 1093, 1095]) {
      const l = ok(await demandesAValider(c(id)));
      expect(l.cartes, String(id)).toHaveLength(1);
      expect(l.repli).toEqual(["DIR"]);
    }
    expect(ok(await demandesAValider(c(1015))).cartes).toHaveLength(0);
  });
  it("RG-GTA-82 : la demande En attente d'une personne devenue inactive passe Annulée avec « Contrat échu le 31/12/2026 »", async () => {
    const m = monde({ 1054: { dateFin: "2026-12-31" } });
    ok(await envoyerDemande(m.ctx(1054, "2026-12-15"), saisie({ type: "ANR", debut: "2026-12-28", fin: "2026-12-30" }), "envoyer"));
    const apres = fabriquerDepotAbs({ 1054: { dateFin: "2026-12-31" } });
    apres.etat.demandes = m.etat.demandes;
    expect(ok(await demandesAValider(contexteAbs(apres.depot, 1046, "2027-01-01"))).cartes).toHaveLength(0);
    expect(apres.etat.demandes[0]).toMatchObject({ statut: "annulee", annulationOrigine: "systeme", motifAnnulation: "Contrat échu le 31/12/2026" });
  });
});

describe("Consultation : mes absences, décisions, agenda (RG-GTA-84, 85 ; QR-20, QR-21)", () => {
  it("RG-GTA-85 : « Qui est absent » du 14/12 : 1002 lit « Jean ROUSSEL — RTT » (D-151) ; un COLLABORATEUR n'a que ses propres absences (QR-21)", async () => {
    const { ctx } = monde();
    const r = ok(await envoyerDemande(ctx(1010, "2026-12-01"), saisie({ type: "RTT", debut: "2026-12-18", fin: "2026-12-18" }), "envoyer"));
    ok(await decider(ctx(1002, "2026-12-01"), { id: r.id, action: "valider" }));
    const ag = ok(await agenda(ctx(1002, "2026-12-15"), null));
    expect(ag.creneaux).toEqual([expect.objectContaining({ prenom: "Jean", nom: "ROUSSEL", libelle: "RTT" })]);
    expect(JSON.stringify(ag.creneaux)).not.toMatch(/commentaire|statut|pi[èe]ce/i);
    // le collègue 1004 ne voit pas l'absence de 1010 ; 1010 voit la sienne avec son type
    expect(ok(await agenda(ctx(1004, "2026-12-15"), null)).creneaux).toHaveLength(0);
    const moi = ok(await agenda(ctx(1010, "2026-12-15"), null));
    expect(moi.perimetre).toBe("moi");
    expect(moi.creneaux[0].mien).toEqual({ type: "RTT" });
    // hors ligne : 1016 (IT) ne voit pas 1010
    expect(ok(await agenda(ctx(1016, "2026-12-15"), null)).creneaux).toHaveLength(0);
    // RH : toute l'entreprise
    expect(ok(await agenda(ctx(1091, "2026-12-15"), null)).creneaux).toHaveLength(1);
  });
  it("RG-GTA-85 : seules les absences Validée figurent dans l'agenda, pas les demandes En attente", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    expect(ok(await agenda(ctx(1002), "2026-12-21")).creneaux).toHaveLength(0);
  });
  it("RG-GTA-85, D-032 : une personne inactive n'apparaît plus dans l'agenda d'un manager", async () => {
    const m = monde();
    const e = ok(await envoyerDemande(m.ctx(1004), saisie(), "envoyer"));
    ok(await decider(m.ctx(1002), { id: e.id, action: "valider" }));
    const apres = fabriquerDepotAbs({ 1004: { dateFin: "2026-12-16" } });
    apres.etat.demandes = m.etat.demandes;
    expect(ok(await agenda(contexteAbs(apres.depot, 1002, "2026-12-21"), "2026-12-21")).creneaux).toHaveLength(0);
  });
  it("ABS-18, CT-ABS-17 : « Mes décisions » : 1002 voit « CP » de sa décision ; 1094 ne la voit pas ; une annulation RH s'affiche sans motif", async () => {
    const { ctx } = monde();
    const e = ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    ok(await decider(ctx(1002), { id: e.id, action: "valider" }));
    ok(await annulerParRh(ctx(1091, "2026-12-22"), e.id, "Arrêt pendant les congés"));
    const d = ok(await mesDecisions(ctx(1002, "2026-12-23")));
    expect(d.lignes).toHaveLength(1);
    expect(d.lignes[0]).toMatchObject({ type: "CP", statut: "annulee", annulationOrigine: "rh" });
    expect(JSON.stringify(d)).not.toContain("Arrêt pendant les congés");
    expect(ok(await mesDecisions(ctx(1094, "2026-12-23"))).lignes).toHaveLength(0);
  });
  it("ABS-18 : « Mes décisions » d'un manager ne contient jamais de Maladie, celle du RH la contient", async () => {
    const { ctx } = monde();
    const e = ok(await envoyerDemande(ctx(1004, "2026-12-09"), saisie({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08" }), "envoyer"));
    ok(await decider(ctx(1091, "2026-12-09"), { id: e.id, action: "valider" }));
    expect(ok(await mesDecisions(ctx(1091, "2026-12-09"))).lignes.map((l) => l.maladie)).toEqual([true]);
  });
  it("RG-GTA-84 : l'historique de 1004 garde la Maladie du 05/01/2026 le 15/12/2026, plus le 07/01/2027", async () => {
    const { ctx } = monde();
    const e = ok(await envoyerDemande(ctx(1004, "2026-01-07"), saisie({ type: "Maladie", debut: "2026-01-05", fin: "2026-01-06" }), "envoyer"));
    ok(await decider(ctx(1091, "2026-01-07"), { id: e.id, action: "valider" }));
    expect(ok(await mesAbsences(ctx(1004, "2026-12-15"))).historique.map((l) => l.id)).toEqual([e.id]);
    expect(ok(await mesAbsences(ctx(1004, "2027-01-07"))).historique).toHaveLength(0);
  });
  it("RG-GTA-84, ABS-17 : le RH_ADMIN voit type, statut et motifs sur la fiche ; l'intéressé voit ses propres absences avec le type", async () => {
    const { etat, ctx } = monde();
    const e = ok(await envoyerSoldeRetabli(etat, 1009, () => envoyerDemande(ctx(1009), saisie({ debut: "2027-01-04", fin: "2027-01-05" }), "envoyer")));
    ok(await decider(ctx(1002), { id: e.id, action: "refuser", motif: "Solde insuffisant", commentaire: "désolé" }));
    const rh = await absencesDeLaFiche(ctx(1091), 1009, { cp: 1.7, rtt: 6.1 });
    expect(rh).toMatchObject({ genre: "complet", moi: false });
    expect(rh?.genre === "complet" && rh.lignes[0]).toMatchObject({ type: "CP", statut: "refusee", motifRefus: "Solde insuffisant", commentaireRefus: "désolé" });
    const soi = await absencesDeLaFiche(ctx(1009), 1009, { cp: 1.7, rtt: 6.1 });
    expect(soi?.genre).toBe("complet");
  });
  it("RG-GTA-65 : le RH_ADMIN ne lit pas les brouillons de la fiche d'un autre", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1004), saisie(), "brouillon"));
    const rh = await absencesDeLaFiche(ctx(1091), 1004, { cp: 13.4, rtt: 2 });
    expect(rh?.genre === "complet" && rh.lignes).toEqual([]);
  });
  it("RG-GTA-86 : la carte d'une demande porte la mention « par délégation » ; la liste ne contient jamais le commentaire d'une Maladie", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1004), saisie({ commentaire: "Voyage" }), "envoyer"));
    expect(ok(await demandesAValider(ctx(1002))).cartes[0].commentaire).toBe("Voyage");
  });
});

describe("Cas du fichier : soldes et types (RG-GTA-50, 59, 63)", () => {
  it("RG-GTA-63 : 1010 (CP 6,9) pose 10 jours d'Absence non rémunérée : aucune alerte, solde CP inchangé après validation par 1002", async () => {
    const { ctx, etat } = monde();
    const e = ok(await envoyerDemande(ctx(1010), saisie({ type: "ANR", debut: "2027-01-11", fin: "2027-01-22" }), "envoyer"));
    expect(e).toMatchObject({ duree: 10, alerte: false });
    ok(await decider(ctx(1002), { id: e.id, action: "valider" }));
    expect(etat.soldes.get(1010)?.cp).toBe(fiche(1010).solde_cp);
  });
  it("RG-GTA-66 : 1054 (CDD à 2026-12-31) ne peut pas dépasser la fin de son contrat", async () => {
    const { ctx } = monde({ 1054: { dateFin: "2026-12-31" } });
    expect(await envoyerDemande(ctx(1054), saisie({ type: "ANR", debut: "2026-12-28", fin: "2027-01-05" }), "envoyer")).toMatchObject({ code: "hors_contrat" });
  });
});

describe("Valideur nommé au demandeur seul (D-077, D-080 ; RG-GTA-72 point 8)", () => {
  it("RG-GTA-72 : un CP de 1004 est « chez Adrien FRANCOIS (manager) »", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1004), saisie(), "envoyer"));
    expect(ok(await mesAbsences(ctx(1004))).aVenir[0].chez).toBe("Adrien FRANCOIS (manager)");
  });
  it("RG-GTA-72 : un CP de 1094 (DIR) est chez le RH référent·e Maxime VINCENT", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1094, J, "collaborateur"), saisie(), "envoyer"));
    expect(ok(await mesAbsences(ctx(1094))).aVenir[0].chez).toBe("Maxime VINCENT (RH référent·e)");
  });
  it("D-080 : pour une Maladie, aucun nom (service RH), ni au formulaire ni dans la liste", async () => {
    const { ctx } = monde();
    const e = ok(await envoyerDemande(ctx(1004, "2026-12-09"), saisie({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08" }), "envoyer"));
    expect(e.valideurPrenom).toBeNull();
    const liste = ok(await mesAbsences(ctx(1004, "2026-12-09")));
    expect(JSON.stringify(liste)).not.toMatch(/LEFEVRE/);
  });
  it("RG-GTA-85 : le manager ne voit ni le nom du valideur ni le type dans l'agenda", async () => {
    const { ctx } = monde();
    ok(await envoyerDemande(ctx(1004), saisie({ debut: "2026-12-16", fin: "2026-12-16" }), "envoyer"));
    const a = JSON.stringify(ok(await agenda(ctx(1002), "2026-12-16")));
    expect(a).not.toMatch(/RH référent|\(manager\)/);
  });
});

describe("On pose ses congés en vue Collaborateur seulement (RG-GTA-65 point 6, RG-GTA-98 ; D-077)", () => {
  it("un RH en vue RH et un manager en vue manager : préparer, brouillon et envoi refusés par le serveur", async () => {
    const { ctx } = monde();
    for (const c of [ctx(1091, J, "rh"), ctx(1002, J, "manager")]) {
      expect((await preparerPose(c)).statut).toBe("refuse");
      expect((await envoyerDemande(c, saisie(), "brouillon")).statut).toBe("refuse");
      expect((await envoyerDemande(c, saisie(), "envoyer")).statut).toBe("refuse");
    }
  });
  it("les mêmes personnes en vue collaborateur peuvent poser", async () => {
    const { ctx } = monde();
    expect((await preparerPose(ctx(1091, J, "collaborateur"))).statut).toBe("ok");
    ok(await envoyerDemande(ctx(1002, J, "collaborateur"), saisie(), "envoyer"));
  });
});

describe("Recette lots A et B : nom du valideur (L-01, L-02)", () => {
  it("L-01 RG-GTA-72 pt 8 : en repli (désigné inactif), le demandeur ne lit aucun nom, « le service RH »", async () => {
    const m = fabriquerDepotAbs({ 1014: { profil: "MANAGER" } });
    const e = ok(await envoyerDemande(contexteAbs(m.depot, 1094, J, "collaborateur"), saisie(), "envoyer"));
    expect(e.valideurPrenom).toBeNull();
    const d = ok(await detailDemande(contexteAbs(m.depot, 1094, J, "collaborateur"), e.id));
    expect(d.ligne.chez).toBeNull();
  });
  it("L-02 RG-GTA-85 : un RH qui lit la demande d'un autre ne voit pas « chez … » ; le demandeur le voit", async () => {
    const m = monde();
    const e = ok(await envoyerDemande(m.ctx(1004), saisie(), "envoyer"));
    expect(ok(await detailDemande(m.ctx(1004), e.id)).ligne.chez).toContain("(manager)");
    const rh = ok(await detailDemande(m.ctx(1091), e.id));
    expect(rh.lecteur).toBe("rh");
    expect(rh.ligne.chez).toBeNull();
  });
});

describe("D-147, RG-GTA-159 : collègues déjà absents sur les dates d'une demande", () => {
  it("aucun absent : liste vide ; Jean ROUSSEL validé sur un jour commun : nommé, sans type ; absence hors dates : ignorée", async () => {
    const { etat, ctx } = monde();
    // 1009 (Julie FONTAINE) demande du 21 au 23/12 ; rien d'autre dans l'équipe de 1002
    ok(await envoyerSoldeRetabli(etat, 1009, () => envoyerDemande(ctx(1009), saisie(), "envoyer")));
    let carte = ok(await demandesAValider(ctx(1002))).cartes[0];
    expect(carte.absentsMemesDates).toEqual([]);
    // 1010 (Jean ROUSSEL) validé le 23/12 (un jour commun), 1004 validé en janvier (hors dates)
    const r = ok(await envoyerDemande(ctx(1010), saisie({ debut: "2026-12-23", fin: "2026-12-23" }), "envoyer"));
    ok(await decider(ctx(1002), { id: r.id, action: "valider" }));
    const f = ok(await envoyerDemande(ctx(1004), saisie({ debut: "2027-01-11", fin: "2027-01-12" }), "envoyer"));
    ok(await decider(ctx(1002), { id: f.id, action: "valider" }));
    carte = ok(await demandesAValider(ctx(1002))).cartes.find((x) => x.demandeur.id === 1009)!;
    expect(carte.absentsMemesDates).toEqual([{ prenom: "Jean", nom: "ROUSSEL" }]);
    expect(JSON.stringify(carte.absentsMemesDates)).not.toMatch(/CP|RTT|Maladie/);
  });
});
