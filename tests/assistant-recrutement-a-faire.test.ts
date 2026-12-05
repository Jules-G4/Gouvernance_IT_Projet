/**
 * Jules phase 2 (D-270) : intention de données RECRUTEMENT_A_FAIRE, « Qu'est-ce qui reste à faire en recrutement ? ».
 * RH en vue RH (tachesRecrutement + demandes en attente) et manager en vue Manager (comptes « Nouveau » et « Présélectionné » de SES offres) ;
 * RH en vue Manager, manager non rattaché, collaborateur : réponse neutre ou liste vide, sans rien révéler. Cinq lignes au plus, jamais de nom, jamais conservée.
 * Non-capture : J-REC-25 (« Comment faire une demande de recrutement ? ») et CT-AST-05 (« Quelles sont les candidatures ? »).
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { brancher, ctx as ctxRec, monde, OFFRE, type Monde } from "./aides-recrutement";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";
import type { ContexteAssistant, JournalAssistant } from "@/lib/assistant/types";

const DATE = "2026-12-16";
const Q = "Qu'est-ce qui reste à faire en recrutement ?";
const NEUTRE = "Je n'ai pas cette information pour toi.";
let m: Monde;
let svc: typeof import("@/lib/assistant/service");
let sourcesDepuisServices: typeof import("@/lib/assistant/sources").sourcesDepuisServices;
let moteur: typeof import("@/lib/assistant/moteur");

beforeEach(async () => {
  vi.resetModules();
  m = monde();
  m.tables.candidatures[0].colonne = "Présélectionné";
  m.tables.candidatures.push({ ...m.tables.candidatures[0], id: "99999999-9999-4999-8999-999999999999", nom: "DUBOIS", prenom: "Karim", colonne: "Nouveau", email: "k@example.org" });
  m.tables.demandes_recrutement = [{ id: "d1", statut: "en_attente", id_manager: 1002, intitule: "Comptable" }, { id: "d2", statut: "acceptee", id_manager: 1002, intitule: "Juriste" }];
  brancher(m);
  svc = await import("@/lib/assistant/service");
  ({ sourcesDepuisServices } = await import("@/lib/assistant/sources"));
  moteur = await import("@/lib/assistant/moteur");
});

const ROLE = { 1091: "RH_ADMIN", 1002: "MANAGER", 1094: "MANAGER", 1004: "COLLABORATEUR" } as const;
type Id = keyof typeof ROLE;
const VUE_DEFAUT = { 1091: "rh", 1002: "manager", 1094: "manager", 1004: "collaborateur" } as const;

function monter(id: Id, vue: "rh" | "manager" | "collaborateur" = VUE_DEFAUT[id]) {
  const notes: Parameters<JournalAssistant["noter"]>[0][] = [];
  const c: ContexteAssistant = {
    moi: { id, profil: ROLE[id] }, vue,
    limiteur: { consommer: async () => true },
    journal: { noter: async (e) => { notes.push(e); } },
    sources: sourcesDepuisServices(contexteAbs(fabriquerDepotAbs().depot, id, DATE, vue), ctxRec(id, ROLE[id], vue)),
  };
  return { c, notes };
}
const demander = async (id: Id, vue?: "rh" | "manager" | "collaborateur", q: string = Q) => {
  const x = monter(id, vue);
  return { r: await svc.poserQuestionTiroir(x.c, q), notes: x.notes };
};

describe("Reconnaissance (D-270)", () => {
  it("la question type et ses variantes donnent RECRUTEMENT_A_FAIRE", () => {
    for (const q of [Q, "Que reste-t-il à faire en recrutement ?", "Prochaines étapes du recrutement", "Quoi de urgent en recrutement ?"]) {
      const k = moteur.comprendre(q, "RH_ADMIN", "rh");
      expect(k?.type === "intention" ? k.intention.code : k?.type, q).toBe("RECRUTEMENT_A_FAIRE");
    }
  });
  it("J-REC-25 : « Comment faire une demande de recrutement ? » reste la fiche, pas l'intention de données", () => {
    for (const [p, v] of [["MANAGER", "manager"], ["RH_ADMIN", "rh"]] as const) {
      const k = moteur.comprendre("Comment faire une demande de recrutement ?", p, v);
      expect(k?.type).toBe("fiche");
      if (k?.type === "fiche") expect(k.fiche.code).toBe("J-REC-25");
    }
  });
  it("CT-AST-05 : « Quelles sont les candidatures ? » n'est pas captée et reste neutre pour le collaborateur", async () => {
    const k = moteur.comprendre("Quelles sont les candidatures ?", "COLLABORATEUR", "collaborateur");
    expect(k?.type === "intention" ? k.intention.code : null).not.toBe("RECRUTEMENT_A_FAIRE");
    expect((await demander(1004, "collaborateur", "Quelles sont les candidatures ?")).r).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [] });
  });
  it("droits : RH en vue RH et manager en vue Manager seulement", async () => {
    const { INTENTIONS, estAutorisee } = await import("@/lib/assistant/intentions");
    const i = INTENTIONS.find((x) => x.code === "RECRUTEMENT_A_FAIRE")!;
    expect(i.droits).toEqual([{ profil: "RH_ADMIN", vue: "rh" }, { profil: "MANAGER", vue: "manager" }]);
    expect(estAutorisee(i, "RH_ADMIN", "manager")).toBe(false);
  });
});

describe("Réponses calculées côté serveur (D-270)", () => {
  it("RH en vue RH : demandes en attente + tâches de ses offres, nombres seuls, « Y aller » vers /recrutement", async () => {
    const { r, notes } = await demander(1091);
    expect(r.statut).toBe("ok");
    expect(r.lignes).toEqual(["1 demande de recrutement à traiter", "Chargé(e) de paie : 1 candidature à trier"]);
    expect(r.lien).toEqual({ href: "/recrutement", libelle: "Ouvrir le recrutement" });
    expect(r.chemin).toBe("recrutement");
    expect(r.memoire).toBeNull(); // jamais conservée (D-101)
    expect(notes).toEqual([{ code: "RECRUTEMENT_A_FAIRE", role: "RH_ADMIN", vue: "rh", resultat: "ok" }]); // journal : code, rôle, vue, résultat
  });
  it("manager rattaché (1002) : comptes « Nouveau » et « Présélectionné » de son offre, jamais de nom", async () => {
    const { r } = await demander(1002);
    expect(r.statut).toBe("ok");
    expect(r.lignes).toEqual(["Chargé(e) de paie : 1 candidature à trier", "Chargé(e) de paie : 1 candidat présélectionné, entretien à planifier"]);
    expect(r.lien?.href).toBe("/recrutement");
    expect(r.chemin).toBe("recrutement");
    expect(r.memoire).toBeNull();
  });
  it("aucun nom, e-mail ni téléphone de candidat dans la réponse (RH et manager)", async () => {
    for (const id of [1091, 1002] as Id[]) expect(JSON.stringify((await demander(id)).r)).not.toMatch(/MARCHAND|Léa|DUBOIS|Karim|example\.org|06 39/);
  });
  it("plafond : cinq lignes au plus, le total reste annoncé", async () => {
    for (let n = 2; n <= 8; n++) {
      const id = `${n}1111111-1111-4111-8111-111111111111`;
      m.tables.offres_emploi.push({ ...m.tables.offres_emploi[0], id, intitule: `Offre ${n}` });
      m.tables.candidatures.push({ ...m.tables.candidatures[0], id: `${n}9999999-9999-4999-8999-999999999999`, offre_id: id, colonne: "Nouveau" });
    }
    const { r } = await demander(1091);
    expect(r.lignes).toHaveLength(svc.MAX_A_FAIRE);
    expect(svc.MAX_A_FAIRE).toBe(5);
    expect(r.texte).toMatch(/^À faire en recrutement : \d+ \(5 affichées\)\.$/);
  });
  it("rien à faire : message « à jour », toujours avec le lien", async () => {
    m.tables.candidatures = [];
    m.tables.demandes_recrutement = [];
    const { r } = await demander(1002);
    expect(r).toMatchObject({ statut: "ok", texte: "Rien à faire en recrutement pour le moment : tout est à jour.", lignes: [] });
    expect(r.lien?.href).toBe("/recrutement");
  });
});

describe("Contournements (D-270, ANO-CF-04, CT-AST-05)", () => {
  it("RH en vue Manager : réponse neutre, comme les autres intentions de données, aucune lecture", async () => {
    const lus: string[] = [];
    const x = monter(1091, "manager");
    x.c.sources = { ...x.c.sources, resteAFaireRecrutement: async () => { lus.push("lu"); return []; } };
    const r = await svc.poserQuestionTiroir(x.c, Q);
    expect(r).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [], lien: null });
    expect(r.chemin).toBeUndefined();
    expect(lus).toEqual([]);
  });
  it("RH ou manager en vue Collaborateur, collaborateur : réponse neutre", async () => {
    for (const [id, v] of [[1091, "collaborateur"], [1002, "collaborateur"], [1004, "collaborateur"]] as const) {
      expect((await demander(id, v)).r, `${id} ${v}`).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [], lien: null });
    }
  });
  it("manager non rattaché (1094) : liste vide, rien sur l'offre d'un autre manager", async () => {
    const { r } = await demander(1094);
    expect(r.lignes).toEqual([]);
    expect(JSON.stringify(r)).not.toContain("paie");
  });
  it("CT-AST-33 : rejeu direct par le code RECRUTEMENT_A_FAIRE (jamais mémorisable) : réponse neutre, rien de conservé, aucune lecture", async () => {
    for (const id of [1091, 1002, 1004] as Id[]) {
      const lus: string[] = [];
      const x = monter(id);
      x.c.sources = { ...x.c.sources, resteAFaireRecrutement: async () => { lus.push("lu"); return []; } };
      const r = await svc.rejouerParCode(x.c, "RECRUTEMENT_A_FAIRE");
      expect(r, String(id)).toMatchObject({ statut: "refuse", texte: NEUTRE, memoire: null });
      expect(lus).toEqual([]);
    }
    expect(svc.catalogueMemorisable("RH_ADMIN", "rh").map((x) => x.code)).not.toContain("RECRUTEMENT_A_FAIRE");
  });
  it("défense en profondeur : la source refuse hors RH en vue RH et manager en vue Manager", async () => {
    for (const [id, v] of [[1091, "manager"], [1091, "collaborateur"], [1004, "collaborateur"]] as const) {
      expect(await monter(id, v).c.sources.resteAFaireRecrutement!(), `${id} ${v}`).toBeNull();
    }
  });
  it("le chemin « recrutement » proposé est un chemin déjà permis au RH en vue RH et au manager en vue Manager (aucun droit de plus)", () => {
    expect(svc.cheminsAutorises("RH_ADMIN", "rh")).toContain("recrutement");
    expect(svc.cheminsAutorises("MANAGER", "manager")).toContain("recrutement");
  });
});
