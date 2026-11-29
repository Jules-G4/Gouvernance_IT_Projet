/**
 * Périmètres, vues et moteur de recherche (fonctions pures), sur le CSV fictif conforme.
 * Date de consultation : 15/12/2026 (73 actifs, 25 inactifs).
 */
import { describe, expect, it } from "vitest";
import {
  calculerPerimetre, controlerTerme, equipeDe, ligneHierarchique, managerOrdinaire, noeudActif, peutChangerVers, peutLireFiche, peutRechercher,
  rechercher, resoudreVue, vuesDisponibles, type CandidatRecherche, type Noeud,
} from "@/lib/collaborateurs/acces";
import { baseDepuisCsv, DATE_CONSULTATION as J } from "./aides-collaborateurs";

const base = baseDepuisCsv();
const noeuds: Noeud[] = base.map((c) => ({
  id: c.id_collaborateur, idManager: c.id_manager, profil: c.profil_acces, dateEmbauche: c.date_embauche, dateFin: c.date_fin_contrat,
}));
const candidats: CandidatRecherche[] = base.map((c) => ({
  id: c.id_collaborateur, nom: c.nom, prenom: c.prenom, email: c.email, intitulePoste: c.intitule_poste,
  codeService: c.code_service, dateEmbauche: c.date_embauche, dateFin: c.date_fin_contrat,
}));
const profil = (id: number) => base.find((c) => c.id_collaborateur === id)!.profil_acces;
const moi = (id: number) => ({ id, profil: profil(id) });
const perim = (id: number, vue: "rh" | "manager" | "collaborateur", inclureInactifs = false) =>
  calculerPerimetre({ moi: moi(id), vue, noeuds, dateRef: J, inclureInactifs });
const chercher = (id: number, vue: "rh" | "manager" | "collaborateur", terme: string, inclure = false) =>
  rechercher(candidats, terme, perim(id, vue, inclure), vue, id, J).resultats.map((r) => r.id);

describe("Fichier de référence", () => {
  it("98 personnes dont 73 actives au 15/12/2026", () => {
    expect(base.length).toBe(98);
    expect(noeuds.filter((n) => noeudActif(n, J)).length).toBe(73);
  });
});

describe("Ligne hiérarchique complète (D-006, D-032) : sert seulement aux conflits d'intérêts (RG-INT) depuis D-130", () => {
  // RG-GTA-100 : 1002 voit ses subordonnés actifs seulement, jamais 1008 (inactif)
  it("1002 : 1004, 1009, 1010 (1008 inactif exclu)", () => {
    expect([...ligneHierarchique(1002, noeuds, J)].sort()).toEqual([1004, 1009, 1010]);
  });
  // D-032 : le calcul traverse le manager inactif 1006
  it("1094 trouve 1001 à travers 1006 inactif, sans inclure 1006 ni lui-même", () => {
    const l = ligneHierarchique(1094, noeuds, J);
    expect(l.has(1001)).toBe(true);
    expect(l.has(1006)).toBe(false);
    expect(l.has(1094)).toBe(false);
    expect(l.size).toBe(67);
  });
  it("résiste à une boucle hiérarchique", () => {
    const boucle: Noeud[] = [
      { id: 1, idManager: 2, profil: "MANAGER", dateEmbauche: "2020-01-01", dateFin: null },
      { id: 2, idManager: 1, profil: "MANAGER", dateEmbauche: "2020-01-01", dateFin: null },
    ];
    expect([...ligneHierarchique(1, boucle, J)]).toEqual([2]);
  });
});

describe("Équipe du manager (RG-GTA-142, D-130, CDC §5.1)", () => {
  const equipe = (id: number) => [...equipeDe(id, noeuds, J)].sort((a, b) => a - b);
  it("1002 : 1004, 1009, 1010 (subordonnés directs actifs ; 1008 inactif exclu)", () => {
    expect(equipe(1002)).toEqual([1004, 1009, 1010]);
  });
  it("1094 : 27 personnes, ses subordonnés directs + 1001 et 1003 remontés à travers 1006 inactif ; jamais 1004 (équipe de 1002) ni lui-même", () => {
    const e = equipe(1094);
    expect(e).toHaveLength(27);
    for (const id of [1002, 1016, 1021, 1044, 1064, 1096, 1001, 1003, 1005]) expect(e).toContain(id);
    for (const id of [1004, 1006, 1094, 1042, 1049]) expect(e).not.toContain(id);
  });
  it("le manager ordinaire de 1001 est 1094 (1006 inactif) ; celui de 1004 est 1002 ; 1094 (sans manager) n'en a pas", () => {
    const parId = new Map(noeuds.map((n) => [n.id, n]));
    expect(managerOrdinaire(parId.get(1001)!, parId, J)).toBe(1094);
    expect(managerOrdinaire(parId.get(1004)!, parId, J)).toBe(1002);
    expect(managerOrdinaire(parId.get(1094)!, parId, J)).toBeNull();
  });
  it("si 1002 devient inactif, 1004, 1009 et 1010 remontent dans l'équipe de 1094 (repli D-024)", () => {
    const copie = noeuds.map((n) => (n.id === 1002 ? { ...n, dateFin: "2026-11-30" } : n));
    const e = equipeDe(1094, copie, J);
    for (const id of [1004, 1009, 1010]) expect(e.has(id)).toBe(true);
    expect(e.has(1002)).toBe(false);
  });
  it("résiste à une boucle hiérarchique", () => {
    const boucle: Noeud[] = [
      { id: 1, idManager: 2, profil: "MANAGER", dateEmbauche: "2020-01-01", dateFin: null },
      { id: 2, idManager: 1, profil: "MANAGER", dateEmbauche: "2020-01-01", dateFin: null },
    ];
    expect([...equipeDe(1, boucle, J)]).toEqual([2]);
  });
  it("CT-ALIGN-01 et 02 : la fiche de 1004 est refusée à 1094 (vue manager), ouverte à 1002", () => {
    expect(peutLireFiche(perim(1094, "manager"), 1004, true)).toBe(false);
    expect(peutLireFiche(perim(1002, "manager"), 1004, true)).toBe(true);
    expect(peutLireFiche(perim(1094, "manager"), 1094, true)).toBe(true); // sa propre fiche (CDC §5.1)
  });
});

describe("Vues disponibles (RG-GTA-95)", () => {
  const vues = (id: number) => vuesDisponibles(moi(id), noeuds, J);
  it("COLLABORATEUR 1004 : une seule vue", () => expect(vues(1004)).toEqual(["collaborateur"]));
  it("MANAGER 1002 : manager et collaborateur", () => expect(vues(1002)).toEqual(["manager", "collaborateur"]));
  it("RH_ADMIN 1091 sans équipe : RH et collaborateur, pas manager", () => expect(vues(1091)).toEqual(["rh", "collaborateur"]));
  it("RH_ADMIN avec un subordonné actif : trois vues (copie où 1004 a pour manager 1091)", () => {
    const copie = noeuds.map((n) => (n.id === 1004 ? { ...n, idManager: 1091 } : n));
    expect(vuesDisponibles(moi(1091), copie, J)).toEqual(["rh", "manager", "collaborateur"]);
  });
  it("RH_ADMIN dont le seul subordonné est inactif : pas de vue manager", () => {
    const copie = noeuds.map((n) => (n.id === 1008 ? { ...n, idManager: 1091 } : n));
    expect(vuesDisponibles(moi(1091), copie, J)).toEqual(["rh", "collaborateur"]);
  });
  it("MANAGER sans équipe active garde sa vue manager (1096 dont le subordonné devient inactif)", () => {
    const copie = noeuds.map((n) => (n.id === 1099 ? { ...n, dateFin: "2026-10-31" } : n));
    expect(vuesDisponibles(moi(1096), copie, J)).toEqual(["manager", "collaborateur"]);
  });
  // RG-GTA-97 : vue par défaut ; RG-GTA-99 : vue enregistrée devenue non autorisée
  it("nouvelle session : vue la plus haute", () => {
    expect(resoudreVue(undefined, vues(1091), "RH_ADMIN")).toEqual({ ok: true, vue: "rh" });
    expect(resoudreVue(undefined, vues(1002), "MANAGER")).toEqual({ ok: true, vue: "manager" });
    expect(resoudreVue(undefined, vues(1004), "COLLABORATEUR")).toEqual({ ok: true, vue: "collaborateur" });
  });
  it("vue enregistrée non autorisée : refus et repli (cookie « rh » d'un manager, vue inconnue)", () => {
    expect(resoudreVue("rh", vues(1002), "MANAGER")).toEqual({ ok: false, raison: "vue_changee", repli: "manager" });
    expect(resoudreVue("manager", vues(1004), "COLLABORATEUR")).toMatchObject({ ok: false, repli: "collaborateur" });
    expect(resoudreVue("ADMIN", vues(1002), "MANAGER")).toMatchObject({ ok: false, raison: "vue_inconnue" });
    expect(resoudreVue({ vue: "rh" }, vues(1004), "COLLABORATEUR")).toMatchObject({ ok: false });
  });
  it("changement de vue : seulement parmi les vues autorisées", () => {
    expect(peutChangerVers("collaborateur", vues(1002))).toBe(true);
    expect(peutChangerVers("rh", vues(1002))).toBe(false);
    expect(peutChangerVers("manager", vues(1091))).toBe(false);
    expect(peutChangerVers("", vues(1091))).toBe(false);
    expect(peutChangerVers(undefined, vues(1091))).toBe(false);
  });
});

describe("Périmètre selon le rôle et la vue (RG-GTA-98, 100)", () => {
  it("RH_ADMIN en vue RH : toute l'entreprise, actifs par défaut", () => {
    expect(perim(1091, "rh")).toEqual({ genre: "entreprise", inclureInactifs: false });
    expect(perim(1091, "rh", true)).toEqual({ genre: "entreprise", inclureInactifs: true });
  });
  it("la vue collaborateur plafonne même un RH_ADMIN : sa fiche seulement", () => {
    expect(perim(1091, "collaborateur", true)).toEqual({ genre: "ids", ids: new Set([1091]) });
  });
  it("la vue manager d'un RH_ADMIN : sa ligne, pas l'entreprise (copie où 1004 a pour manager 1091)", () => {
    const copie = noeuds.map((n) => (n.id === 1004 ? { ...n, idManager: 1091 } : n));
    const p = calculerPerimetre({ moi: moi(1091), vue: "manager", noeuds: copie, dateRef: J });
    expect(p).toEqual({ genre: "ids", ids: new Set([1091, 1004]) });
    expect(peutLireFiche(p, 1005, true)).toBe(false);
  });
  it("MANAGER : sa ligne + lui-même ; la case « inactifs » est sans effet", () => {
    const p = perim(1002, "manager", true);
    expect(p).toEqual({ genre: "ids", ids: new Set([1002, 1004, 1009, 1010]) });
    expect(peutLireFiche(p, 1008, false)).toBe(false);
  });
  // CT-VUE-01/12 : un rôle qui n'a pas droit à la vue n'obtient rien
  it("un MANAGER qui demande la vue RH, un COLLABORATEUR qui demande manager ou RH : aucun périmètre", () => {
    expect(perim(1002, "rh").genre).toBe("aucun");
    expect(perim(1004, "rh").genre).toBe("aucun");
    expect(perim(1004, "manager").genre).toBe("aucun");
  });
  it("peutLireFiche : un inactif n'est ouvert que par la vue RH", () => {
    expect(peutLireFiche(perim(1091, "rh"), 1008, false)).toBe(true);
    expect(peutLireFiche(perim(1094, "manager"), 1008, false)).toBe(false);
  });
  it("seul le RH_ADMIN en vue RH et le manager en vue manager peuvent chercher", () => {
    expect(peutRechercher(moi(1091), "rh")).toBe(true);
    expect(peutRechercher(moi(1091), "collaborateur")).toBe(false);
    expect(peutRechercher(moi(1002), "manager")).toBe(true);
    expect(peutRechercher(moi(1002), "collaborateur")).toBe(false);
    expect(peutRechercher(moi(1004), "collaborateur")).toBe(false);
    expect(peutRechercher(moi(1004), "rh")).toBe(false);
  });
});

describe("Contrôle du texte saisi (D-060)", () => {
  // RG-GTA-101, QF-02
  it("2 caractères minimum, un chiffre seul accepté, 50 au plus", () => {
    expect(controlerTerme("f")).toEqual({ ok: false, raison: "trop_court" });
    expect(controlerTerme("")).toEqual({ ok: false, raison: "trop_court" });
    expect(controlerTerme(" a ")).toEqual({ ok: false, raison: "trop_court" });
    expect(controlerTerme("1")).toEqual({ ok: true, terme: "1" });
    expect(controlerTerme("fo")).toEqual({ ok: true, terme: "fo" });
    expect(controlerTerme("a".repeat(50)).ok).toBe(true);
    expect(controlerTerme("a".repeat(51))).toEqual({ ok: false, raison: "trop_long" });
    expect(controlerTerme(42)).toEqual({ ok: false, raison: "trop_court" });
    expect(controlerTerme(null)).toEqual({ ok: false, raison: "trop_court" });
  });
});

describe("Recherche : champs et mode de correspondance (RG-GTA-101)", () => {
  it("nom, prénom, identifiant et poste (1091, vue RH)", () => {
    expect(chercher(1091, "rh", "fon")).toContain(1004);
    expect(chercher(1091, "rh", "chr")).toContain(1004);
    expect(chercher(1091, "rh", "1004")).toEqual([1004]);
    expect(chercher(1091, "rh", "chargé recru")).toContain(1004);
    expect(chercher(1091, "rh", "charge recru")).toContain(1004);
  });
  it("e-mail (avant le @) cherchable par le RH_ADMIN seulement", () => {
    expect(chercher(1091, "rh", "s.mey")).toEqual([1001]);
    expect(chercher(1091, "rh", "entreprise")).toEqual([]);
    expect(chercher(1094, "manager", "s.mey")).toEqual([]); // manager : e-mail non cherché
  });
  // CT-REC-06 : pas de recherche sur salaire, naissance, contrat
  it("jamais de recherche sur salaire, date de naissance, type de contrat, maladie", () => {
    const salaire = String(base.find((c) => c.id_collaborateur === 1091)!.salaire_brut_mensuel).slice(0, 4);
    expect(chercher(1091, "rh", salaire)).not.toContain(1091);
    expect(chercher(1091, "rh", "1986")).toEqual([]);
    expect(chercher(1091, "rh", "maladie")).toEqual([]);
    expect(chercher(1091, "rh", "freelance")).toEqual([]);
  });
  it("caractères spéciaux traités comme du texte", () => {
    for (const t of ["%%", "__", "' OR 1=1 --", "=1+1", "<script>"]) expect(chercher(1091, "rh", t)).toEqual([]);
  });
  it("l'intitulé corrigé à l'import est cherché (1094 « directrice »)", () => {
    expect(chercher(1091, "rh", "directrice")).toContain(1094);
  });
});

describe("Recherche : périmètre par rôle (RG-GTA-100 à 102)", () => {
  // RG-GTA-100 critère 1
  it("1094 trouve 1001 (« meyer ») mais pas 1006 (inactif)", () => {
    const ids = chercher(1094, "manager", "meyer");
    expect(ids).toContain(1001);
    expect(ids).not.toContain(1006);
  });
  // RG-GTA-100 critère 2, CT-REC-03
  it("1002 cherche « meyer » : rien (1001 hors de sa ligne)", () => {
    expect(chercher(1002, "manager", "meyer")).toEqual([]);
    expect(chercher(1002, "manager", "1005")).toEqual([]);
  });
  // RG-GTA-100 critère 3
  it("1091 trouve les DURAND actifs ; l'inactif 1012 seulement avec « Inclure les inactifs »", () => {
    const sans = chercher(1091, "rh", "durand");
    expect(sans).toEqual(expect.arrayContaining([1093, 1077]));
    expect(sans).not.toContain(1012);
    expect(chercher(1091, "rh", "durand", true)).toContain(1012);
  });
  // RG-GTA-102 critère 1, CT-REC-04
  it("1002 saisit « 1 » : 1002, 1004, 1009, 1010, pas 1008 ni 1011", () => {
    expect(chercher(1002, "manager", "1").sort()).toEqual([1002, 1004, 1009, 1010]);
  });
  it("un manager sans équipe active retrouve sa propre fiche", () => {
    const copie = noeuds.map((n) => (n.id === 1099 ? { ...n, dateFin: "2026-10-31" } : n));
    const c2 = candidats.map((c) => (c.id === 1099 ? { ...c, dateFin: "2026-10-31" } : c));
    const p = calculerPerimetre({ moi: moi(1096), vue: "manager", noeuds: copie, dateRef: J });
    expect(rechercher(c2, "1096", p, "manager", 1096, J).resultats.map((r) => r.id)).toEqual([1096]);
  });
  it("RH_ADMIN en vue collaborateur ou collaborateur : aucune recherche", () => {
    expect(chercher(1091, "collaborateur", "durand")).toEqual([]);
    expect(chercher(1004, "collaborateur", "fon")).toEqual([]);
  });
  // CT-REC-02 : plafond du serveur à 10, 8 affichées côté écran
  it("plafond du serveur : 10 résultats au plus, avec l'indication « plus de résultats »", () => {
    const r = rechercher(candidats, "10", perim(1091, "rh"), "rh", 1091, J);
    expect(r.resultats.length).toBe(10);
    expect(r.plusDeResultats).toBe(true);
  });
  it("ordre : identifiant exact d'abord, puis nom, puis prénom", () => {
    const r = chercher(1091, "rh", "1004");
    expect(r[0]).toBe(1004);
    const noms = rechercher(candidats, "durand", perim(1091, "rh"), "rh", 1091, J).resultats.map((x) => x.nom + x.prenom);
    expect(noms).toEqual([...noms].sort((a, b) => a.localeCompare(b, "fr")));
  });
  // CT-REC-07 : la réponse ne contient que 5 champs (+ badges)
  it("chaque résultat : identifiant, nom, prénom, poste, service, rien d'autre", () => {
    const r = rechercher(candidats, "fon", perim(1002, "manager"), "manager", 1002, J).resultats;
    expect(r.length).toBeGreaterThan(0);
    for (const x of r) expect(Object.keys(x).sort()).toEqual(["id", "nom", "poste", "prenom", "service"]);
    const texte = JSON.stringify(rechercher(candidats, "1", perim(1091, "rh", true), "rh", 1091, J));
    expect(texte).not.toMatch(/@entreprise|salaire|naissance|solde|manager|profil/i);
  });
  it("badges : « Inactif » (vue RH avec la case), « Toi » (manager)", () => {
    const inactifs = rechercher(candidats, "durand", perim(1091, "rh", true), "rh", 1091, J).resultats;
    expect(inactifs.find((x) => x.id === 1012)?.inactif).toBe(true);
    expect(inactifs.find((x) => x.id === 1093)?.inactif).toBeUndefined();
    const toi = rechercher(candidats, "1002", perim(1002, "manager"), "manager", 1002, J).resultats;
    expect(toi[0].toi).toBe(true);
  });
});
