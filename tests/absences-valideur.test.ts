/** Valideur unique, RH_ADMIN désigné, délégation, auto-validation : cas réels du fichier fictif (RG-GTA-72 à 74, 80, 81). */
import { describe, expect, it } from "vitest";
import {
  calculerValideur, delegatairesPossibles, droitDeTraiter, estDesigne, peutLireDemande, RH_DESIGNES, servicesDe, type DelegationAbs,
} from "@/lib/absences/valideur";
import { personnes } from "./aides-absences";

const J = "2026-12-15";
const P = personnes();
const valideur = (id: number, type: "CP" | "Maladie" = "CP", jour = J, m = P) => calculerValideur(m.get(id)!, type, m, jour, true);
const idsDe = (id: number, type: "CP" | "Maladie" = "CP") => valideur(id, type).ids;

describe("Valideur unique : cas réels (RG-GTA-72)", () => {
  it("RG-GTA-72 : 1004 → 1002 (manager direct actif)", () => {
    expect(valideur(1004)).toMatchObject({ ids: [1002], via: "manager" });
  });
  it("RG-GTA-72, 225 : 1001 et 1003 → RH désigné 1091 (manager 1006 inactif : on ne remonte plus, D-713)", () => {
    expect(idsDe(1001)).toEqual([1091]);
    expect(idsDe(1003)).toEqual([1091]);
  });
  it("RG-GTA-72, 225 : 1005 → 1091 (manager 1007 inactif)", () => {
    expect(idsDe(1005)).toEqual([1091]);
  });
  it("RG-GTA-72, 225 : 1069, 1071, 1072, 1074 (LOG) → 1091 (manager 1061 inactif)", () => {
    for (const id of [1069, 1071, 1072, 1074]) expect(idsDe(id), String(id)).toEqual([1091]);
  });
  it("RG-GTA-72, 225 : 1031, 1034, 1036 (COMPTA) → 1091 (manager 1035 inactif) ; 1088, 1090 (JUR) → 1091 (manager 1089 inactif)", () => {
    for (const id of [1031, 1034, 1036, 1088, 1090]) expect(idsDe(id), String(id)).toEqual([1091]);
  });
  it("RG-GTA-72 : 1002 → 1094 ; 1099 → 1096 (freelance MANAGER conservé, risque signalé) ; 1030 → 1021", () => {
    expect(idsDe(1002)).toEqual([1094]);
    expect(idsDe(1099)).toEqual([1096]);
    expect(idsDe(1030)).toEqual([1021]);
  });
  it("RG-GTA-72 : le valideur n'est jamais le demandeur", () => {
    for (const p of P.values()) {
      for (const t of ["CP", "Maladie"] as const) expect(valideur(p.id, t).ids).not.toContain(p.id);
    }
  });
  it("RG-GTA-72 : 1094 n'est PAS le valideur de 1004 (il voit sa ligne mais ne valide pas)", () => {
    expect(idsDe(1004)).not.toContain(1094);
  });
  it("RG-GTA-72, 225 : un manager de la fiche de profil COLLABORATEUR ne valide pas : RH désigné, sans remonter (remplace QA-16 A)", () => {
    const m = personnes({ 1002: { profil: "COLLABORATEUR" } });
    expect(calculerValideur(m.get(1004)!, "CP", m, J, true).ids).toEqual([1091]);
  });
  it("RG-GTA-81, 225 : le valideur est recalculé : manager devenu inactif le 04/01/2027 → RH désigné 1091", () => {
    const m = personnes({ 1002: { dateFin: "2026-12-31" } });
    expect(calculerValideur(m.get(1004)!, "CP", m, "2027-01-04", true).ids).toEqual([1091]);
    expect(calculerValideur(m.get(1004)!, "CP", m, "2026-12-30").ids).toEqual([1002]);
  });
  it("RG-GTA-81 : un réimport qui change id_manager de 1004 en 1016 → 1016, plus 1002", () => {
    const m = personnes({ 1004: { idManager: 1016 } });
    expect(calculerValideur(m.get(1004)!, "CP", m, J).ids).toEqual([1016]);
  });
  it("RG-GTA-72 : un manager absent de la base (ligne rejetée ou en incohérence) → RH_ADMIN désigné", () => {
    const m = personnes({ 1004: { idManager: 9999 } });
    expect(calculerValideur(m.get(1004)!, "CP", m, J)).toMatchObject({ ids: [1091], via: "designe" });
  });
  it("RG-GTA-72 : une boucle de managers ne bloque pas le calcul", () => {
    const m = personnes({ 1002: { idManager: 1004 } });
    expect(calculerValideur(m.get(1004)!, "CP", m, J).ids).toEqual([1002]);
    const m2 = personnes({ 1002: { idManager: 1004, profil: "COLLABORATEUR" } });
    expect(calculerValideur(m2.get(1004)!, "CP", m2, J)).toMatchObject({ via: "designe" });
  });
});

describe("RH_ADMIN désigné par code service (RG-GTA-73, D-029, D-051)", () => {
  it("RG-GTA-73 : la table fixe de D-051", () => {
    expect(RH_DESIGNES).toEqual({ DIR: 1014, IT: 1093, MKT: 1093, RH: 1091, COMPTA: 1091, JUR: 1091, LOG: 1091, VENTES: 1095, ACHAT: 1095 });
  });
  it("RG-GTA-73 : 1015 n'est désigné pour aucun service", () => {
    expect(Object.values(RH_DESIGNES)).not.toContain(1015);
    expect(estDesigne(1015)).toBe(false);
    expect([1014, 1091, 1093, 1095].every(estDesigne)).toBe(true);
  });
  it("RG-GTA-73 : 1094, 1091, 1093, 1095 (DIR, sans manager) → 1014 ; 1014 (IT) → 1093", () => {
    for (const id of [1094, 1091, 1093, 1095]) expect(valideur(id), String(id)).toMatchObject({ ids: [1014], via: "designe" });
    expect(valideur(1014)).toMatchObject({ ids: [1093], via: "designe" });
  });
  it("RG-GTA-73 : 1015 (IT, sans manager) → 1093", () => {
    expect(idsDe(1015)).toEqual([1093]);
  });
  it("RG-GTA-73 : aucune demande ne revient à son auteur : aucun RH_ADMIN n'est désigné pour son propre service sans manager", () => {
    for (const id of [1014, 1015, 1091, 1093, 1094, 1095]) expect(RH_DESIGNES[P.get(id)!.codeService]).not.toBe(id);
  });
  it("RG-GTA-73 : services couverts par chaque désigné", () => {
    expect(servicesDe(1091).sort()).toEqual(["COMPTA", "JUR", "LOG", "RH"]);
    expect(servicesDe(1093).sort()).toEqual(["IT", "MKT"]);
    expect(servicesDe(1095).sort()).toEqual(["ACHAT", "VENTES"]);
    expect(servicesDe(1014)).toEqual(["DIR"]);
  });
  it("RG-GTA-73 : repli si le désigné n'est plus RH_ADMIN actif : tout RH_ADMIN actif, sans le demandeur ni 1015 (QA-12, QR-24)", () => {
    const m = personnes({ 1014: { profil: "MANAGER" } });
    const v = calculerValideur(m.get(1094)!, "CP", m, J);
    expect(v.via).toBe("repli");
    expect(v.ids).toEqual([1091, 1093, 1095]);
    expect(v.ids).not.toContain(1015);
    expect(v.designe).toBe(1014);
  });
  it("QM-01 : aucun valideur trouvable (plus aucun RH_ADMIN actif autre que le demandeur) → via « aucun »", () => {
    const m = personnes({ 1014: { profil: "MANAGER" }, 1091: { profil: "MANAGER" }, 1093: { profil: "MANAGER" }, 1095: { profil: "MANAGER" } });
    expect(calculerValideur(m.get(1094)!, "CP", m, J)).toMatchObject({ ids: [], via: "aucun" });
  });
});

describe("Maladie : prise en compte par le RH désigné (RG-GTA-61, QA-05 B)", () => {
  it("RG-GTA-61 : la Maladie de 1004 (RH) va à 1091 et non à 1002", () => {
    expect(valideur(1004, "Maladie")).toMatchObject({ ids: [1091], via: "designe" });
  });
  it("RG-GTA-61 : la Maladie de 1001 va à 1091 (et non à 1094)", () => {
    expect(idsDe(1001, "Maladie")).toEqual([1091]);
  });
  it("RG-GTA-61, 74 : la Maladie du désigné n'est pas prise en compte par lui : 1091 (DIR) → 1014", () => {
    expect(idsDe(1091, "Maladie")).toEqual([1014]);
  });
  it("RG-GTA-61 : un manager n'a aucun droit sur une Maladie, même celle d'un subordonné direct (1002 sur 1004)", () => {
    const v = valideur(1004, "Maladie");
    expect(droitDeTraiter(1002, 1004, v, [], P, J)).toEqual({ droit: "aucun", raison: "pas_valideur" });
    expect(droitDeTraiter(1094, 1004, v, [], P, J)).toEqual({ droit: "aucun", raison: "pas_valideur" });
    expect(peutLireDemande(1002, "MANAGER", true, 1004, "en_attente", v, [], P, J)).toBe(false);
  });
  it("CT-ABS-12 : 1093 (RH_ADMIN non désigné pour RH) ne peut pas prendre en compte la Maladie de 1004", () => {
    expect(droitDeTraiter(1093, 1004, valideur(1004, "Maladie"), [], P, J)).toMatchObject({ droit: "aucun" });
  });
});

describe("Auto-validation interdite (RG-GTA-74, D-031)", () => {
  it("RG-GTA-74 : 1002 ne traite pas sa propre demande, valideur de sa demande = 1094", () => {
    const v = valideur(1002);
    expect(v.ids).toEqual([1094]);
    expect(droitDeTraiter(1002, 1002, v, [], P, J)).toEqual({ droit: "aucun", raison: "propre_demande" });
  });
  it("RG-GTA-74 : 1014, délégataire de 1093 (désigné IT), ne traite pas sa propre demande (valideur 1093)", () => {
    const d: DelegationAbs = { id: "d1", idDelegant: 1093, idDelegataire: 1014, dateDebut: "2026-12-21", dateFin: "2027-01-01", revoqueeLe: null };
    const v = valideur(1014);
    expect(v.ids).toEqual([1093]);
    expect(droitDeTraiter(1014, 1014, v, [d], P, "2026-12-21")).toEqual({ droit: "aucun", raison: "propre_demande" });
    expect(droitDeTraiter(1093, 1014, v, [d], P, "2026-12-21")).toEqual({ droit: "valideur" });
  });
  it("RG-GTA-72, 86, 225 : 1091 traite la demande de 1001 (manager inactif, RH désigné) ; 1094 ne traite ni celle de 1001 ni celle de 1004 (valideur 1002)", () => {
    expect(droitDeTraiter(1091, 1001, valideur(1001), [], P, J)).toEqual({ droit: "valideur" });
    expect(droitDeTraiter(1094, 1001, valideur(1001), [], P, J)).toMatchObject({ droit: "aucun" });
    expect(droitDeTraiter(1094, 1004, valideur(1004), [], P, J)).toMatchObject({ droit: "aucun" });
    expect(droitDeTraiter(1002, 1004, valideur(1004), [], P, J)).toEqual({ droit: "valideur" });
    expect(droitDeTraiter(1002, 1001, valideur(1001), [], P, J)).toMatchObject({ droit: "aucun" });
  });
});

describe("Délégation du RH_ADMIN désigné (RG-GTA-80, D-030)", () => {
  const deleg = (partiel: Partial<DelegationAbs> = {}): DelegationAbs => ({
    id: "d1", idDelegant: 1091, idDelegataire: 1093, dateDebut: "2026-12-21", dateFin: "2027-01-03", revoqueeLe: null, ...partiel,
  });
  const maladie1004 = valideur(1004, "Maladie");
  it("RG-GTA-80 : pendant la délégation 1091 → 1093, 1093 ET 1091 traitent la Maladie de 1004", () => {
    expect(droitDeTraiter(1093, 1004, maladie1004, [deleg()], P, "2026-12-22")).toEqual({ droit: "delegataire", pour: 1091, delegation: "d1" });
    expect(droitDeTraiter(1091, 1004, maladie1004, [deleg()], P, "2026-12-22")).toEqual({ droit: "valideur" });
  });
  it("RG-GTA-80 : le dernier jour est inclus (03/01/2027), le 04/01/2027 la délégation est terminée", () => {
    expect(droitDeTraiter(1093, 1004, maladie1004, [deleg()], P, "2027-01-03").droit).toBe("delegataire");
    expect(droitDeTraiter(1093, 1004, maladie1004, [deleg()], P, "2027-01-04").droit).toBe("aucun");
    expect(droitDeTraiter(1093, 1004, maladie1004, [deleg()], P, "2026-12-20").droit).toBe("aucun");
  });
  it("RG-GTA-80 : une délégation révoquée n'a plus d'effet", () => {
    expect(droitDeTraiter(1093, 1004, maladie1004, [deleg({ revoqueeLe: "2026-12-22T10:00:00Z" })], P, "2026-12-22").droit).toBe("aucun");
  });
  it("RG-GTA-80 : la délégation ne couvre pas les demandes d'un autre désigné (1093 → 1014 pour DIR n'est pas dans la délégation de 1091)", () => {
    expect(droitDeTraiter(1093, 1094, valideur(1094), [deleg()], P, "2026-12-22").droit).toBe("aucun");
  });
  it("RG-GTA-80 point 5 : le délégataire est relu à chaque action : devenu COLLABORATEUR ou inactif, plus aucun effet (CT-ABS-30)", () => {
    const m = personnes({ 1093: { profil: "COLLABORATEUR" } });
    expect(droitDeTraiter(1093, 1004, calculerValideur(m.get(1004)!, "Maladie", m, "2026-12-22"), [deleg()], m, "2026-12-22").droit).toBe("aucun");
    const m2 = personnes({ 1093: { dateFin: "2026-12-21" } });
    expect(droitDeTraiter(1093, 1004, calculerValideur(m2.get(1004)!, "Maladie", m2, "2026-12-22"), [deleg()], m2, "2026-12-22").droit).toBe("aucun");
  });
  it("RG-GTA-80 : 1015 ne peut jamais agir en délégataire (QA-11)", () => {
    expect(droitDeTraiter(1015, 1004, maladie1004, [deleg({ idDelegataire: 1015 })], P, "2026-12-22").droit).toBe("aucun");
  });
  it("RG-GTA-80 : pas de sous-délégation : un délégataire n'agit que pour le délégant qui a un droit de valideur", () => {
    const sous = deleg({ id: "d2", idDelegant: 1093, idDelegataire: 1095 });
    expect(droitDeTraiter(1095, 1004, maladie1004, [deleg(), sous], P, "2026-12-22").droit).toBe("aucun");
  });
  it("RG-GTA-80 : délégataires proposés = RH_ADMIN actifs, ni soi-même ni 1015 (1091 → 1014, 1093, 1095)", () => {
    expect(delegatairesPossibles(1091, P, J)).toEqual([1014, 1093, 1095]);
    expect(delegatairesPossibles(1091, P, J)).not.toContain(1002);
  });
});

describe("Droit de lire une demande (QR-23, PA-08)", () => {
  const v = valideur(1004);
  it("brouillon : lisible par son auteur seul, pas même par un RH_ADMIN (RG-GTA-65)", () => {
    expect(peutLireDemande(1004, "COLLABORATEUR", true, 1004, "brouillon", v, [], P, J)).toBe(true);
    expect(peutLireDemande(1091, "RH_ADMIN", true, 1004, "brouillon", v, [], P, J)).toBe(false);
    expect(peutLireDemande(1002, "MANAGER", true, 1004, "brouillon", v, [], P, J)).toBe(false);
  });
  it("demande envoyée : demandeur, valideur et RH_ADMIN la lisent ; 1094 et un collègue non", () => {
    expect(peutLireDemande(1002, "MANAGER", true, 1004, "en_attente", v, [], P, J)).toBe(true);
    expect(peutLireDemande(1091, "RH_ADMIN", true, 1004, "en_attente", v, [], P, J)).toBe(true);
    expect(peutLireDemande(1094, "MANAGER", true, 1004, "en_attente", v, [], P, J)).toBe(false);
    expect(peutLireDemande(1005, "COLLABORATEUR", true, 1004, "validee", v, [], P, J)).toBe(false);
  });
  it("une personne inactive ne lit rien", () => {
    expect(peutLireDemande(1004, "COLLABORATEUR", false, 1004, "en_attente", v, [], P, J)).toBe(false);
  });
});

describe("RG-GTA-72 conservé hors absences : la remontée reste le comportement par défaut (tableau de bord, entretiens)", () => {
  it("RG-GTA-72 : sans l'option, 1001 (manager 1006 inactif) remonte à 1094 ; avec sansRemontee (RG-GTA-225) : RH désigné 1091", () => {
    expect(calculerValideur(P.get(1001)!, "CP", P, J).ids).toEqual([1094]);
    expect(calculerValideur(P.get(1001)!, "CP", P, J, true).ids).toEqual([1091]);
  });
});
