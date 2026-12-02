/** Contrôles d'envoi, alerte de solde, déduction et recrédit : cas réels du fichier fictif, dates 2026-2027. */
import { describe, expect, it } from "vitest";
import {
  auteurPeutAnnulerValidee, commentaireRetenu, controlerEnvoi, dansHistorique12Mois, estIndisponibilite, soldeApresDeduction,
  soldeApresRecredit, soldePrevisionnel, soldeSuffisantPourValider, typesAutorises, type AbsenceExistante, type EntreeDemande,
} from "@/lib/absences/regles";
import { contexteControle, fiche } from "./aides-absences";

const demande = (partiel: Partial<EntreeDemande> = {}): EntreeDemande => {
  const e: EntreeDemande = { type: "CP", debut: "2026-12-21", fin: "2026-12-23", debutApresMidi: false, finAMidi: false, commentaire: "", ...partiel };
  // RG-GTA-165 : une Maladie exige les trois champs de l'arrêt ; valeurs valides par défaut (date d'effet = premier jour)
  return e.type === "Maladie" && partiel.arret === undefined ? { ...e, arret: { prolongation: false, dateEffet: e.debut, sortieAutorisee: true } } : e;
};
const J = "2026-12-15"; // point de suivi

describe("Données du fichier fictif (RG-GTA-50)", () => {
  it("RG-GTA-50 : 1004 a CP 13,4 j et RTT 2,0 j ; 1009 a CP 1,7 j", () => {
    expect([fiche(1004).solde_cp, fiche(1004).solde_rtt]).toEqual([13.4, 2]);
    expect(fiche(1009).solde_cp).toBe(1.7);
  });
});

describe("Saisie d'un congé : scénario 5.5 (RG-GTA-55, 65, 69)", () => {
  it("RG-GTA-55, 69 : 1004 pose 3 jours de CP, aucune alerte, solde prévisionnel 10,4", () => {
    const r = controlerEnvoi(demande(), contexteControle(1004, J));
    expect(r).toMatchObject({ ok: true, duree: 3, alerte: null });
    expect(r.ok && soldeApresDeduction(13.4, r.duree)).toBe(10.4);
  });
  it("RG-GTA-75 : 13,4 − 3 = 10,4 et 1,7 − 0,5 = 1,2, sans erreur d'arrondi", () => {
    expect(soldeApresDeduction(13.4, 3)).toBe(10.4);
    expect(soldeApresDeduction(1.7, 0.5)).toBe(1.2);
  });
  it("RG-GTA-79 : le recrédit remet exactement 13,4 (10,4 + 3) et 2,0 (1,0 + 1)", () => {
    expect(soldeApresRecredit(10.4, 3)).toBe(13.4);
    expect(soldeApresRecredit(1, 1)).toBe(2);
  });
  it("RG-GTA-57 : 1042 (taux 0,8) pose 5 jours, comme un temps plein ; solde CP 6,0 → 1,0", () => {
    const r = controlerEnvoi(demande({ debut: "2027-02-08", fin: "2027-02-12" }), contexteControle(1042, J));
    expect(r).toMatchObject({ ok: true, duree: 5 });
    expect(soldeApresDeduction(6, 5)).toBe(1);
  });
  it("RG-GTA-57 : 1003 (taux 0,5) = 3 jours du 01 au 03/02/2027, comme 1004", () => {
    const a = controlerEnvoi(demande({ debut: "2027-02-01", fin: "2027-02-03" }), contexteControle(1003, J));
    const b = controlerEnvoi(demande({ debut: "2027-02-01", fin: "2027-02-03" }), contexteControle(1004, J));
    expect(a).toMatchObject({ ok: true, duree: 3 });
    expect(b).toMatchObject({ ok: true, duree: 3 });
  });
});

describe("Alerte de solde insuffisant (RG-GTA-69, QA-04)", () => {
  it("RG-GTA-69 : 1009 (CP 1,7 j) pose 2 jours : alerte non bloquante (1,7 j pour 2 j)", () => {
    const r = controlerEnvoi(demande({ debut: "2027-01-04", fin: "2027-01-05" }), contexteControle(1009, J));
    expect(r).toMatchObject({ ok: true, duree: 2, alerte: { soldePrevisionnel: 1.7, duree: 2 } });
  });
  it("RG-GTA-69 : durée = solde, pas d'alerte (le solde tombera à 0,0)", () => {
    const r = controlerEnvoi(demande({ debut: "2027-01-04", fin: "2027-01-04" }), contexteControle(1009, J, { soldes: { cp: 1, rtt: 0 } }));
    expect(r).toMatchObject({ ok: true, duree: 1, alerte: null });
  });
  it("RG-GTA-69 : deux demandes en attente de 1 j pour un solde de 1,7 : pas d'alerte pour la 1re, alerte pour la 2e (0,7 j)", () => {
    const premiere: AbsenceExistante = { debut: "2027-01-04", fin: "2027-01-04", debutApresMidi: false, finAMidi: false, statut: "en_attente", type: "CP", duree: 1 };
    expect(controlerEnvoi(demande({ debut: "2027-01-04", fin: "2027-01-04" }), contexteControle(1009, J))).toMatchObject({ ok: true, alerte: null });
    const r = controlerEnvoi(demande({ debut: "2027-01-05", fin: "2027-01-05" }), contexteControle(1009, J, { existantes: [premiere] }));
    expect(r).toMatchObject({ ok: true, alerte: { soldePrevisionnel: 0.7, duree: 1 } });
  });
  it("RG-GTA-69 : le solde prévisionnel ne tient compte que des demandes EN ATTENTE du même type", () => {
    const existantes: AbsenceExistante[] = [
      { debut: "2027-02-01", fin: "2027-02-02", debutApresMidi: false, finAMidi: false, statut: "validee", type: "CP", duree: 2 },
      { debut: "2027-03-01", fin: "2027-03-01", debutApresMidi: false, finAMidi: false, statut: "en_attente", type: "RTT", duree: 1 },
      { debut: "2027-04-01", fin: "2027-04-02", debutApresMidi: false, finAMidi: false, statut: "en_attente", type: "CP", duree: 2 },
    ];
    expect(soldePrevisionnel(13.4, existantes, "CP")).toBe(11.4);
    expect(soldePrevisionnel(2, existantes, "RTT")).toBe(1);
  });
  it("RG-GTA-69 : un solde négatif importé (D-017) déclenche l'alerte pour toute demande de CP", () => {
    const r = controlerEnvoi(demande(), contexteControle(1004, J, { soldes: { cp: -2, rtt: 2 } }));
    expect(r).toMatchObject({ ok: true, alerte: { soldePrevisionnel: -2 } });
  });
  it("RG-GTA-63 : une Absence non rémunérée de 10 jours (1010) ne déclenche aucune alerte de solde", () => {
    const r = controlerEnvoi(demande({ type: "ANR", debut: "2027-01-11", fin: "2027-01-22" }), contexteControle(1010, J));
    expect(r).toMatchObject({ ok: true, duree: 10, alerte: null, soldePrevisionnel: null });
  });
  it("RG-GTA-75 : à la validation, on refuse si la durée dépasse le solde (1,7 j pour 2 j) ; durée = solde passe", () => {
    expect(soldeSuffisantPourValider(1.7, 2)).toBe(false);
    expect(soldeSuffisantPourValider(2, 2)).toBe(true);
    expect(soldeSuffisantPourValider(null, 1)).toBe(false);
  });
});

describe("Ordre des contrôles bloquants (RG-GTA-65)", () => {
  const c = contexteControle(1004, "2026-12-09");
  it("(a) type manquant puis dates manquantes", () => {
    expect(controlerEnvoi(demande({ type: "" }), c)).toMatchObject({ ok: false, code: "type_manquant" });
    expect(controlerEnvoi(demande({ debut: "" }), c)).toMatchObject({ ok: false, code: "date_manquante" });
    expect(controlerEnvoi(demande({ fin: "2026-02-31" }), c)).toMatchObject({ ok: false, code: "date_manquante" });
  });
  it("(a) type inconnu (appel direct) : « Congé sabbatique » refusé (RG-GTA-59)", () => {
    expect(controlerEnvoi(demande({ type: "Congé sabbatique" as never }), c)).toMatchObject({ ok: false, code: "type_inconnu" });
  });
  it("(b) fin avant début", () => {
    expect(controlerEnvoi(demande({ debut: "2026-12-23", fin: "2026-12-21" }), c)).toMatchObject({ ok: false, code: "fin_avant_debut" });
  });
  it("(c) RG-GTA-58 : du 27/12/2027 au 03/01/2028 refusé ; le 01/01/2026 accepté comme borne", () => {
    expect(controlerEnvoi(demande({ debut: "2027-12-27", fin: "2028-01-03" }), c)).toMatchObject({ ok: false, code: "hors_bornes" });
    expect(controlerEnvoi(demande({ type: "Maladie", debut: "2025-12-30", fin: "2026-01-02" }), c)).toMatchObject({ ok: false, code: "hors_bornes" });
  });
  it("(d) RG-GTA-60 : 1062 (freelance) ne peut poser que « Autre » : CP et RTT refusés", () => {
    const cf = contexteControle(1062, "2026-12-01");
    expect(controlerEnvoi(demande({ type: "CP" }), cf)).toMatchObject({ ok: false, code: "type_interdit" });
    expect(controlerEnvoi(demande({ type: "RTT" }), cf)).toMatchObject({ ok: false, code: "type_interdit" });
    expect(controlerEnvoi(demande({ type: "Autre", debut: "2026-12-14", fin: "2026-12-15" }), cf)).toMatchObject({ ok: true, duree: 2 });
  });
  it("(d) RG-GTA-60 : un stagiaire (1081 à 2027-03-28) ne peut poser que « Autre »", () => {
    const cs = contexteControle(1081, "2026-12-01", { typeContrat: "Stage", dateFinContrat: "2027-03-28" });
    expect(controlerEnvoi(demande({ type: "CP" }), cs)).toMatchObject({ ok: false, code: "type_interdit" });
    expect(controlerEnvoi(demande({ type: "Autre" }), cs)).toMatchObject({ ok: true });
  });
  it("RG-GTA-60 : types proposés selon le contrat", () => {
    expect(typesAutorises("CDI")).toHaveLength(13); // « Autre » retiré, 8 types supplémentaires sans les 2 de l'alternance, plus le télétravail (RG-GTA-162, 163, 176)
    expect(typesAutorises("Alternance")).toHaveLength(15);
    expect(typesAutorises("Freelance")).toEqual(["Autre"]);
    expect(typesAutorises("Stage")).toEqual(["TELETRAVAIL", "Autre"]); // télétravail ouvert à tous les contrats sauf freelance (RG-GTA-176)
  });
  it("(e) RG-GTA-66 : 1054 (CDD à 2026-12-31) ne peut pas dépasser la fin du contrat ; du 28 au 31/12 : 4 jours", () => {
    const c54 = contexteControle(1054, "2026-12-15", { dateFinContrat: "2026-12-31" });
    expect(controlerEnvoi(demande({ type: "ANR", debut: "2026-12-28", fin: "2027-01-05" }), c54)).toMatchObject({ ok: false, code: "hors_contrat" });
    expect(controlerEnvoi(demande({ type: "ANR", debut: "2026-12-28", fin: "2026-12-31" }), c54)).toMatchObject({ ok: true, duree: 4 });
  });
  it("(e) RG-GTA-66 : avant la date d'embauche, refus", () => {
    expect(controlerEnvoi(demande({ type: "Maladie", debut: "2026-01-05", fin: "2026-01-06" }), contexteControle(1081, "2026-12-01", { typeContrat: "CDI", dateEmbauche: "2026-02-01" })))
      .toMatchObject({ ok: false, code: "hors_contrat" });
  });
  it("(f) RG-GTA-67 : le 09/12/2026, un CP du 07 au 08/12 est refusé, une Maladie sur les mêmes dates est acceptée", () => {
    expect(controlerEnvoi(demande({ debut: "2026-12-07", fin: "2026-12-08" }), c)).toMatchObject({ ok: false, code: "passe" });
    expect(controlerEnvoi(demande({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08" }), c)).toMatchObject({ ok: true, duree: 2, alerte: null });
  });
  it("(f) RG-GTA-67 : une demande qui commence aujourd'hui est acceptée", () => {
    expect(controlerEnvoi(demande({ debut: "2026-12-09", fin: "2026-12-09" }), c)).toMatchObject({ ok: true, duree: 1 });
  });
  it("(g) RG-GTA-56 : un CP du samedi 26 au dimanche 27/12/2026 est refusé (aucun jour ouvré)", () => {
    expect(controlerEnvoi(demande({ debut: "2026-12-26", fin: "2026-12-27" }), c)).toMatchObject({ ok: false, code: "aucun_jour_ouvre" });
    expect(controlerEnvoi(demande({ type: "Maladie", debut: "2026-12-26", fin: "2026-12-27" }), c)).toMatchObject({ ok: false, code: "aucun_jour_ouvre" });
  });
  it("(h) RG-GTA-68 : une RTT le 23/12 chevauche un CP en attente du 21 au 23/12 ; le 24/12 non ; un CP refusé ne compte pas", () => {
    const attente: AbsenceExistante = { debut: "2026-12-21", fin: "2026-12-23", debutApresMidi: false, finAMidi: false, statut: "en_attente", type: "CP", duree: 3 };
    const ca = contexteControle(1004, J, { existantes: [attente] });
    expect(controlerEnvoi(demande({ type: "RTT", debut: "2026-12-23", fin: "2026-12-23" }), ca)).toMatchObject({ ok: false, code: "chevauchement" });
    expect(controlerEnvoi(demande({ type: "RTT", debut: "2026-12-24", fin: "2026-12-24" }), ca)).toMatchObject({ ok: true, duree: 1 });
    expect(controlerEnvoi(demande(), contexteControle(1004, J, { existantes: [] }))).toMatchObject({ ok: true });
  });
  it("RG-GTA-68 : le message cite les dates et le statut de l'autre demande", () => {
    const attente: AbsenceExistante = { debut: "2026-12-21", fin: "2026-12-23", debutApresMidi: false, finAMidi: false, statut: "en_attente", type: "CP", duree: 3 };
    const r = controlerEnvoi(demande(), contexteControle(1004, J, { existantes: [attente] }));
    expect(r.ok === false && r.message).toContain("21/12/2026 au 23/12/2026 (En attente)");
  });
  it("RG-GTA-70 : 256 caractères de commentaire refusés, 255 acceptés", () => {
    expect(controlerEnvoi(demande({ commentaire: "x".repeat(256) }), contexteControle(1004, J))).toMatchObject({ ok: false, code: "commentaire_long" });
    expect(controlerEnvoi(demande({ commentaire: "x".repeat(255) }), contexteControle(1004, J))).toMatchObject({ ok: true });
  });
  it("RG-GTA-70, QR-26 : pas de commentaire pour une Maladie ; un commentaire est retenu tel quel, sans interprétation", () => {
    expect(commentaireRetenu("Maladie", "opération du genou")).toBeNull();
    expect(commentaireRetenu("CP", "  <script>x</script>  ")).toBe("<script>x</script>");
    expect(commentaireRetenu("CP", "   ")).toBeNull();
  });
  it("RG-GTA-55 : la valeur « durée » envoyée par le navigateur n'existe pas dans l'entrée : seule la durée calculée est renvoyée", () => {
    const r = controlerEnvoi({ ...demande(), duree: 1 } as EntreeDemande, contexteControle(1004, J));
    expect(r).toMatchObject({ ok: true, duree: 3 });
  });
});

describe("Indisponibilité du freelance (RG-GTA-64)", () => {
  it("RG-GTA-64 : freelance + Autre = indisponibilité (validée d'office) ; stagiaire ou salarié : circuit normal", () => {
    expect(estIndisponibilite("Freelance", "Autre")).toBe(true);
    expect(estIndisponibilite("Stage", "Autre")).toBe(false);
    expect(estIndisponibilite("CDI", "Autre")).toBe(false);
  });
});

describe("Annulation et historique (RG-GTA-77, 84)", () => {
  it("RG-GTA-77 : annulation d'une absence validée seulement si elle commence strictement après aujourd'hui (la veille oui, le jour même non)", () => {
    expect(auteurPeutAnnulerValidee("2026-12-21", "2026-12-18")).toBe(true);
    expect(auteurPeutAnnulerValidee("2026-12-21", "2026-12-20")).toBe(true);
    expect(auteurPeutAnnulerValidee("2026-12-21", "2026-12-21")).toBe(false);
  });
  it("RG-GTA-84 : une Maladie du 05 au 06/01/2026 apparaît le 15/12/2026, plus le 07/01/2027", () => {
    expect(dansHistorique12Mois("2026-01-06", "2026-12-15")).toBe(true);
    expect(dansHistorique12Mois("2026-01-06", "2027-01-07")).toBe(false);
  });
  it("RG-GTA-84 : une absence qui finit exactement à J − 12 mois est affichée ; la veille, non", () => {
    expect(dansHistorique12Mois("2026-01-07", "2027-01-07")).toBe(true);
    expect(dansHistorique12Mois("2026-01-06", "2027-01-07")).toBe(false);
  });
});
