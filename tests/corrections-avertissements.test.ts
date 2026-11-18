/**
 * Correction des avertissements d'un rapport d'import par le RH_ADMIN (RG-GTA-88 à 94, 110 à 113 ; COR-01 à 03, CT-COR-xx).
 * Jeu de test : le fichier conforme avec les « copies » des règles (1077 : naissance 2005-03-25 ; 1054 : date de fin vidée ;
 * 1004 : manager = soi-même, donc importé sans manager). Le dépôt est simulé en mémoire ; la base réelle est testée dans corrections-sql.test.ts.
 */
import { describe, expect, it } from "vitest";
import {
  avertissementToujoursVrai, dernierJourCorrigeable, descendants, evaluerCorrection, jetonFiche, managersProposes, rapportCorrigeable,
} from "@/lib/import/corrections";
import { suiteAvertissement, resumeRapport } from "@/lib/import/etat-rapport";
import {
  traiterAvertissement, type AnomalieRapport, type DepotCorrections, type ParamsApplication, type TraceExistante,
} from "@/lib/import/corrections-service";
import type { Collaborateur } from "@/lib/import/types";
import { baseDepuisCsv } from "./aides-collaborateurs";

const AUJOURDHUI = "2026-11-30";
const UN = (id: number, base: Collaborateur[]) => base.find((c) => c.id_collaborateur === id)!;

function monde(retouches: Record<number, Partial<Collaborateur>> = {}) {
  const base = baseDepuisCsv().map((c) => ({ ...c, ...(retouches[c.id_collaborateur] ?? {}) }));
  const fiches = new Map(base.map((c) => [c.id_collaborateur, c]));
  const traces = new Map<number, TraceExistante[]>();
  const refus: string[] = [];
  const ecritures: ParamsApplication[] = [];
  const synchro: number[] = [];
  const anomalies = new Map<number, AnomalieRapport>();
  let n = 0;
  const avert = (code: string, id: number, dateImport = "2026-11-30"): number => {
    const a: AnomalieRapport = { id: ++n, importId: "i1", ligne: 2, idCollaborateur: id, colonne: null, code, niveau: "avertissement", dateImport };
    anomalies.set(a.id, a);
    return a.id;
  };
  const depot: DepotCorrections = {
    async anomalie(id) { return anomalies.get(id) ?? null; },
    async traces(id) { return traces.get(id) ?? []; },
    async fiches() { return { fiches, enAttente: new Set() }; },
    async appliquer(p) {
      const existantes = traces.get(p.anomalieId) ?? [];
      const deja = existantes.find((t) => t.type === p.type || p.type === "verifie");
      if (deja) return { statut: "deja", par: deja.auteurLibelle, parId: deja.auteurId, le: deja.creeLe };
      const f = fiches.get(p.idCollaborateur)!;
      for (const [k, v] of Object.entries(p.attendu)) if ((f as unknown as Record<string, unknown>)[k] !== v) return { statut: "modifiee" };
      if (p.type === "corrige") {
        for (const [k, v] of Object.entries(p.colonnes)) (f as unknown as Record<string, unknown>)[k] = k === "id_manager" ? (v === null ? null : Number(v)) : v;
      }
      traces.set(p.anomalieId, [...existantes, { type: p.type, auteurId: p.auteurId, auteurLibelle: p.auteurLibelle, creeLe: "2026-11-30T10:40:00Z" }]);
      ecritures.push(p);
      return { statut: "ok" };
    },
    async refuser(_a, motif) { refus.push(motif); },
    async synchroniser(id) { synchro.push(id); },
  };
  const agir = (qui: number, e: Parameters<typeof traiterAvertissement>[3], date = AUJOURDHUI) =>
    traiterAvertissement(depot, { id: qui, libelle: `Auteur ${qui}` }, date, e);
  return { fiches, avert, depot, agir, traces, refus, ecritures, synchro };
}

describe("RG-GTA-111 : fenêtre de 6 mois", () => {
  it("import du 30/11/2026 : dernier jour corrigeable le 30/05/2027 ; import du 31/08/2026 : le 28/02/2027", () => {
    expect(dernierJourCorrigeable("2026-11-30")).toBe("2027-05-30");
    expect(dernierJourCorrigeable("2026-08-31")).toBe("2027-02-28");
  });
  it("rapport du 30/05/2026 : corrigeable le 30/11/2026, plus le 01/12/2026", () => {
    expect(rapportCorrigeable("2026-05-30", "2026-11-30")).toBe(true);
    expect(rapportCorrigeable("2026-05-30", "2026-12-01")).toBe(false);
  });
  it("correction et confirmation refusées pour un rapport du 15/05/2026, texte de M-COR-09, fiche inchangée", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077, "2026-05-15");
    const jeton = jetonFiche(m.fiches.get(1077)!);
    for (const action of ["corriger", "confirmer"]) {
      const r = await m.agir(1091, { action, anomalieId: a, valeurs: { date_naissance: "1997-03-25" }, jeton });
      expect(r).toMatchObject({ statut: "refus", message: expect.stringContaining("trop ancien") });
    }
    expect(m.fiches.get(1077)!.date_naissance).toBe("2005-03-25");
  });
});

describe("RG-GTA-88 : seuls 5 avertissements, encore vrais", () => {
  it("l'état « encore vrai » suit la fiche actuelle", () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" }, 1054: { date_fin_contrat: null } });
    expect(avertissementToujoursVrai("M-IMP-51", m.fiches.get(1077)!)).toBe(true);
    expect(avertissementToujoursVrai("M-IMP-51", m.fiches.get(1004)!)).toBe(false);
    expect(avertissementToujoursVrai("M-IMP-49", m.fiches.get(1054)!)).toBe(true);
    expect(avertissementToujoursVrai("M-IMP-50", m.fiches.get(1054)!)).toBe(false);
    expect(avertissementToujoursVrai("M-IMP-43", m.fiches.get(1094)!)).toBe(false); // information : jamais corrigeable
  });
  it("un avertissement d'information n'a aucune action ; un appel direct est refusé", async () => {
    const m = monde();
    const a = m.avert("M-IMP-48", 1062);
    expect(suiteAvertissement({ id: a, code: "M-IMP-48", niveau: "avertissement", idCollaborateur: 1062 }, [], { fiches: m.fiches, moiId: 1091, rapportOuvert: true, autreRhActif: true })).toMatchObject({ etat: "information", agir: false });
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: {}, jeton: "x" });
    expect(r.statut).toBe("refus");
    expect(m.ecritures).toHaveLength(0);
  });
  it("RG-GTA-88 point 4 : un avertissement qui ne porte plus sur la fiche est périmé", async () => {
    const m = monde(); // 1077 a 1997-03-25 : plus de problème d'âge
    const a = m.avert("M-IMP-51", 1077);
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "1990-01-01" }, jeton: jetonFiche(m.fiches.get(1077)!) });
    expect(r).toMatchObject({ statut: "refus", message: "Cet avertissement ne concerne plus la fiche actuelle." });
  });
});

describe("RG-GTA-89, 90 : champs, valeurs, recontrôle", () => {
  it("1077 : date de naissance corrigée en 1997-03-25 : enregistrée, avertissement « Corrigé », trace masquée sans nom", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077);
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "1997-03-25" }, jeton: jetonFiche(m.fiches.get(1077)!) });
    expect(r).toMatchObject({ statut: "ok", resultat: "corrige" });
    expect(m.fiches.get(1077)!.date_naissance).toBe("1997-03-25");
    const ecr = m.ecritures[0];
    expect(ecr.changements).toEqual([{ colonne: "date_naissance", avant: "valeur masquée", apres: "valeur masquée" }]);
    expect(JSON.stringify(ecr.changements)).not.toMatch(/2005|1997|DURAND|Camille/);
    expect(ecr.auteurId).toBe(1091); // l'auteur vient de la session, pas de la requête
  });
  it("1077 : une nouvelle naissance qui donne encore moins de 16 ans est enregistrée mais l'avertissement reste", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077);
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "2007-03-25" }, jeton: jetonFiche(m.fiches.get(1077)!) });
    expect(r).toMatchObject({ statut: "ok", resultat: "subsiste" });
    expect(m.fiches.get(1077)!.date_naissance).toBe("2007-03-25");
  });
  it("CT-COR-03 : colonnes non modifiables (salaire, solde, profil, identifiant, e-mail) refusées « Champ non modifiable » et fiche inchangée", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077);
    const jeton = jetonFiche(m.fiches.get(1077)!);
    for (const champ of ["salaire_brut_mensuel", "solde_cp", "profil_acces", "id_collaborateur", "email", "type_contrat", "date_fin_contrat", "id_manager"]) {
      const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "1997-03-25", [champ]: "1" }, jeton });
      expect(r).toMatchObject({ statut: "refus", message: "Champ non modifiable. Rien n'a été enregistré." });
    }
    expect(m.fiches.get(1077)!.salaire_brut_mensuel).toBe(UN(1077, baseDepuisCsv()).salaire_brut_mensuel);
    expect(m.ecritures).toHaveLength(0);
  });
  it("1054 CDD sans fin : vide refusé, 2027-03-31 accepté et 1054 reste actif", async () => {
    const m = monde({ 1054: { date_fin_contrat: null } });
    const a = m.avert("M-IMP-49", 1054);
    const jeton = jetonFiche(m.fiches.get(1054)!);
    expect(await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_fin_contrat: "" }, jeton })).toMatchObject({ statut: "refus", message: expect.stringContaining("obligatoire pour un CDD") });
    expect(await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_fin_contrat: "2027-03-31" }, jeton })).toMatchObject({ statut: "ok", resultat: "corrige" });
    expect(m.synchro).toEqual([]); // le statut n'a pas changé
  });
  it("1054 : date de fin passée = statut qui change : confirmation demandée, rien d'écrit ; confirmée, 1054 devient inactif et son compte est synchronisé", async () => {
    const m = monde({ 1054: { date_fin_contrat: null } });
    const a = m.avert("M-IMP-49", 1054);
    const jeton = jetonFiche(m.fiches.get(1054)!);
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_fin_contrat: "2026-10-31" }, jeton });
    expect(r).toMatchObject({ statut: "confirmation", message: "Cette correction rendra 1054 inactif (contrat échu le 31/10/2026) et désactivera son compte." });
    expect(m.ecritures).toHaveLength(0);
    const r2 = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_fin_contrat: "2026-10-31" }, jeton, confirmerStatut: true });
    expect(r2.statut).toBe("ok");
    expect(m.synchro).toEqual([1054]);
  });
  it("1054 : date de fin avant l'embauche refusée avec les deux dates, fiche inchangée", async () => {
    const m = monde({ 1054: { date_fin_contrat: null } });
    const a = m.avert("M-IMP-49", 1054);
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_fin_contrat: "2025-04-30" }, jeton: jetonFiche(m.fiches.get(1054)!) });
    expect(r).toMatchObject({ statut: "refus", message: "La date de fin de contrat (30/04/2025) est avant la date d'embauche (01/05/2025). Choisis une date après le 01/05/2025." });
    expect(m.fiches.get(1054)!.date_fin_contrat).toBeNull();
  });
  it("dates invalides (2015-13-01, JJ/MM/AAAA, texte) refusées", async () => {
    const m = monde({ 1054: { date_fin_contrat: null } });
    const a = m.avert("M-IMP-49", 1054);
    const jeton = jetonFiche(m.fiches.get(1054)!);
    for (const v of ["2015-13-01", "31/12/2027", "demain", "=1+1"]) {
      expect(await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_fin_contrat: v }, jeton })).toMatchObject({ statut: "refus" });
    }
  });
  it("CDI avec date de fin : la date peut être supprimée", async () => {
    const m = monde({ 1002: { date_fin_contrat: "2030-12-31" } });
    const a = m.avert("M-IMP-50", 1002);
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_fin_contrat: "" }, jeton: jetonFiche(m.fiches.get(1002)!) });
    expect(r).toMatchObject({ statut: "ok", resultat: "corrige" });
    expect(m.fiches.get(1002)!.date_fin_contrat).toBeNull();
  });
  it("aucune modification : même valeur ressaisie refusée", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077);
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "2005-03-25" }, jeton: jetonFiche(m.fiches.get(1077)!) });
    expect(r).toMatchObject({ statut: "refus", message: expect.stringContaining("Aucune modification") });
  });
});

describe("Manager : liste fermée, boucle, motif (RG-GTA-89 point 3, 113)", () => {
  it("1004 sans manager : la liste contient 1002 et pas 1004 ni 1006 (inactif) ; 1094 : presque personne", () => {
    const m = monde({ 1004: { id_manager: null } });
    const ids = managersProposes(1004, m.fiches, "2026-12-15").map((x) => x.id);
    expect(ids).toContain(1002);
    expect(ids).not.toContain(1004);
    expect(ids).not.toContain(1006);
    const dg = managersProposes(1094, m.fiches, "2026-12-15").map((x) => x.id);
    expect(dg).not.toContain(1002);
    expect(dg).toEqual(expect.arrayContaining([1091, 1093]));
    expect(descendants(1094, m.fiches).has(1002)).toBe(true);
  });
  it("sans motif la correction du manager est refusée ; avec « Divers » (hors liste) aussi ; avec un motif valide elle passe et le motif est tracé", async () => {
    const m = monde({ 1004: { id_manager: null } });
    const a = m.avert("M-IMP-45", 1004);
    const jeton = jetonFiche(m.fiches.get(1004)!);
    expect(await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { id_manager: "1002" }, jeton })).toMatchObject({ statut: "refus", message: "Choisis un motif de correction." });
    expect(await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { id_manager: "1002" }, motif: "Divers", jeton })).toMatchObject({ statut: "refus" });
    expect(m.fiches.get(1004)!.id_manager).toBeNull();
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { id_manager: "1002" }, motif: "Erreur de saisie dans le fichier", jeton });
    expect(r).toMatchObject({ statut: "ok", resultat: "corrige" });
    expect(m.fiches.get(1004)!.id_manager).toBe(1002);
    expect(m.ecritures[0]).toMatchObject({ motif: "Erreur de saisie dans le fichier", changements: [{ colonne: "id_manager", avant: null, apres: "1002" }], journal: [{ champ: "id_manager", ancienne: null, nouvelle: "1002" }] });
  });
  it("une boucle (manager de la ligne), soi-même, un inactif, un collaborateur sans profil MANAGER ou un inconnu sont refusés", async () => {
    const m = monde({ 1094: { id_manager: null } });
    const a = m.avert("M-IMP-46", 1094);
    const jeton = jetonFiche(m.fiches.get(1094)!);
    for (const v of ["1002", "1094", "1006", "1004", "9999"]) {
      const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { id_manager: v }, motif: "Autre", jeton });
      expect(r.statut, v).toBe("refus");
    }
    expect(m.fiches.get(1094)!.id_manager).toBeNull();
    expect(await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { id_manager: "1093" }, motif: "Autre", jeton })).toMatchObject({ statut: "ok" });
  });
});

describe("RG-GTA-91 : propre fiche, concurrence, jeton", () => {
  it("1091 ne corrige pas sa propre fiche (refus + trace), 1093 oui", async () => {
    const m = monde({ 1091: { date_fin_contrat: "2030-12-31" } });
    const a = m.avert("M-IMP-50", 1091);
    const jeton = jetonFiche(m.fiches.get(1091)!);
    expect(await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_fin_contrat: "" }, jeton })).toMatchObject({ statut: "refus", message: "Tu ne peux pas corriger ta propre fiche : demande à un autre RH_ADMIN." });
    expect(await m.agir(1091, { action: "confirmer", anomalieId: a, jeton })).toMatchObject({ statut: "refus" });
    expect(m.refus).toContain("propre_fiche");
    expect(await m.agir(1093, { action: "corriger", anomalieId: a, valeurs: { date_fin_contrat: "" }, jeton })).toMatchObject({ statut: "ok" });
    expect(m.ecritures[0].auteurId).toBe(1093);
  });
  it("deux RH_ADMIN : le premier gagne, le second lit « déjà corrigé par … » et non « fiche modifiée » (RG-GTA-112 point 5) ; une seule écriture", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077);
    const jeton = jetonFiche(m.fiches.get(1077)!);
    expect(await m.agir(1093, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "1997-03-25" }, jeton })).toMatchObject({ statut: "ok" });
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "1996-03-25" }, jeton });
    expect(r).toMatchObject({ statut: "refus", message: expect.stringContaining("déjà été corrigé par 1093") });
    expect(m.ecritures).toHaveLength(1);
  });
  it("RG-GTA-112 : fiche modifiée depuis l'ouverture (embauche changée par un réimport) : refus tracé, rien d'enregistré", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077);
    const jeton = jetonFiche(m.fiches.get(1077)!);
    m.fiches.get(1077)!.date_embauche = "2017-03-01";
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "1997-03-25" }, jeton });
    expect(r).toMatchObject({ statut: "refus", message: expect.stringContaining("modifiée depuis") });
    expect(m.fiches.get(1077)!.date_naissance).toBe("2005-03-25");
    expect(m.refus).toContain("fiche_modifiee");
    expect(m.ecritures).toHaveLength(0);
  });
  it("RG-GTA-112 point 4 : un solde qui change (absence validée) ne bloque pas", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077);
    const jeton = jetonFiche(m.fiches.get(1077)!);
    m.fiches.get(1077)!.solde_cp = 12.9;
    expect(await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "1997-03-25" }, jeton })).toMatchObject({ statut: "ok" });
  });
  it("le commentaire de plus de 255 caractères est refusé", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077);
    const r = await m.agir(1091, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "1997-03-25" }, commentaire: "x".repeat(256), jeton: jetonFiche(m.fiches.get(1077)!) });
    expect(r.statut).toBe("refus");
  });
});

describe("RG-GTA-110 : Confirmer sans modifier", () => {
  it("1077 : vérifié, naissance inchangée ; l'état devient « Vérifié » et le compteur distinct", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077);
    const r = await m.agir(1091, { action: "confirmer", anomalieId: a, commentaire: "Apprentissage confirmé par le contrat", jeton: jetonFiche(m.fiches.get(1077)!) });
    expect(r).toMatchObject({ statut: "ok", resultat: "verifie" });
    expect(m.fiches.get(1077)!.date_naissance).toBe("2005-03-25");
    const s = suiteAvertissement({ id: a, code: "M-IMP-51", niveau: "avertissement", idCollaborateur: 1077 }, [{ anomalieId: a, type: "verifie", auteurId: 1091, creeLe: "x" }], { fiches: m.fiches, moiId: 1091, rapportOuvert: true, autreRhActif: true });
    expect(resumeRapport([s])).toEqual({ a_corriger: 0, corrige: 0, verifie: 1, information: 0 });
  });
  it("non disponible pour « Manager = soi-même » : message exact et état inchangé", async () => {
    const m = monde({ 1004: { id_manager: null } });
    const a = m.avert("M-IMP-45", 1004);
    expect(await m.agir(1091, { action: "confirmer", anomalieId: a, jeton: jetonFiche(m.fiches.get(1004)!) })).toMatchObject({ statut: "refus", message: "Confirmation non disponible pour cet avertissement." });
    expect(m.traces.get(a)).toBeUndefined();
  });
  it("un avertissement vérifié peut ensuite être corrigé (il passe « Corrigé »)", async () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const a = m.avert("M-IMP-51", 1077);
    const jeton = jetonFiche(m.fiches.get(1077)!);
    await m.agir(1091, { action: "confirmer", anomalieId: a, jeton });
    expect(await m.agir(1093, { action: "corriger", anomalieId: a, valeurs: { date_naissance: "1997-03-25" }, jeton })).toMatchObject({ statut: "ok" });
    expect(await m.agir(1093, { action: "confirmer", anomalieId: a, jeton })).toMatchObject({ statut: "refus" });
  });
});

describe("Requêtes anormales (COR-01 à 03)", () => {
  it("identifiant d'avertissement inventé, action inconnue, valeurs non-objet : refusés sans écriture", async () => {
    const m = monde();
    expect((await m.agir(1091, { action: "corriger", anomalieId: 999, valeurs: {}, jeton: "x" })).statut).toBe("refus");
    expect((await m.agir(1091, { action: "supprimer", anomalieId: 1 })).statut).toBe("refus");
    expect((await m.agir(1091, { action: "corriger", anomalieId: "1; drop", valeurs: "x" })).statut).toBe("refus");
    expect(m.ecritures).toHaveLength(0);
  });
  it("evaluerCorrection ne laisse passer aucune colonne hors liste", () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const e = evaluerCorrection({ fiche: m.fiches.get(1077)!, fiches: m.fiches, enAttente: new Set(), code: "M-IMP-51", valeurs: { nom: "X" }, dateRef: AUJOURDHUI, auteurId: 1091 });
    expect(e.ok).toBe(false);
  });
});

describe("Rapport : états calculés, jamais réécrits (RG-GTA-92, 88)", () => {
  it("résumé « 1 à corriger · 0 corrigé · 0 vérifié · 2 informations » puis « 0 · 1 corrigé »", () => {
    const m = monde({ 1077: { date_naissance: "2005-03-25" } });
    const ctx = { fiches: m.fiches, moiId: 1091, rapportOuvert: true, autreRhActif: true };
    const av = [
      { id: 1, code: "M-IMP-51", niveau: "avertissement", idCollaborateur: 1077 },
      { id: 2, code: "M-IMP-48", niveau: "avertissement", idCollaborateur: 1062 },
      { id: 3, code: "M-IMP-43", niveau: "avertissement", idCollaborateur: 1094 },
    ];
    expect(resumeRapport(av.map((a) => suiteAvertissement(a, [], ctx)))).toEqual({ a_corriger: 1, corrige: 0, verifie: 0, information: 2 });
    const t = [{ anomalieId: 1, type: "corrige" as const, auteurId: 1091, creeLe: "2026-11-30T10:40:00Z" }];
    expect(resumeRapport(av.map((a) => suiteAvertissement(a, t, ctx)))).toEqual({ a_corriger: 0, corrige: 1, verifie: 0, information: 2 });
  });
  it("sans fiche (rejet, incohérence), sur sa propre fiche ou rapport ancien : « À corriger » sans action", () => {
    const m = monde({ 1091: { date_fin_contrat: "2030-12-31" }, 1077: { date_naissance: "2005-03-25" } });
    const a = (id: number, code: string, idc: number) => ({ id, code, niveau: "avertissement", idCollaborateur: idc });
    expect(suiteAvertissement(a(1, "M-IMP-51", 7777), [], { fiches: m.fiches, moiId: 1091, rapportOuvert: true, autreRhActif: true })).toMatchObject({ agir: false, bloque: expect.stringContaining("Pas encore de fiche") });
    expect(suiteAvertissement(a(2, "M-IMP-50", 1091), [], { fiches: m.fiches, moiId: 1091, rapportOuvert: true, autreRhActif: true })).toMatchObject({ agir: false, bloque: expect.stringContaining("propre fiche") });
    expect(suiteAvertissement(a(2, "M-IMP-50", 1091), [], { fiches: m.fiches, moiId: 1091, rapportOuvert: true, autreRhActif: false })).toMatchObject({ bloque: expect.stringContaining("Aucun autre RH_ADMIN actif") });
    expect(suiteAvertissement(a(3, "M-IMP-51", 1077), [], { fiches: m.fiches, moiId: 1091, rapportOuvert: false, autreRhActif: true })).toMatchObject({ etat: "a_corriger", agir: false, bloque: expect.stringContaining("trop ancien") });
  });
});
