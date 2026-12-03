// @vitest-environment node
/**
 * Correspondance et recherche dans les CV branchées sur la vraie base PGlite (RG-REC-55 à 59, RG-FIL-19 à 22 ; ACV-01 à 04 ; D-140).
 * Jeu fictif : offre « Gestionnaire paie » (compétences SIRH, Paie ; poste de référence « Gestionnaire paie », titulaire actif 1001 :
 * Communication|SIRH|Recrutement|GPEC|Gestion admin RH) → 6 mots-clés. Samir TEST (CV texte : 4 sur 6 = 67 %), Christophe FONTAINE
 * (2 sur 6 = 33 %), Léa MARCHAND (CV en lien : « Non calculé »). Offre de 1094 : Nadia TEST (CV contenant « GPEC »).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, ctxRec, offrePubliee, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { rechercherCandidatures, rechercherDansKanban } from "@/lib/recrutement/filtre-candidatures";
import { kanbanDe } from "@/lib/recrutement/candidats";
import { ficheCandidat } from "@/lib/recrutement/fiche";

let db: PGlite;
let offre: string;
let offre1094: string;
const ids: Record<string, string> = {};
const JOUR = "2027-01-06";
const RH = ctxRec(1091, "RH_ADMIN", "rh", JOUR);
const M1002 = ctxRec(1002, "MANAGER", "manager", JOUR);
const M1094 = ctxRec(1094, "MANAGER", "manager", JOUR);

async function carte(o: string, nom: string, prenom: string, cv: { texte?: string; lien?: string }) {
  const r = (await q(db, "select rec_creer_candidature($1,$2,$3,$4,null,'LinkedIn', public.date_du_jour_paris(), '{}',1091,'RH') as r", [o, nom, prenom, `${prenom}.${nom}@example.org`.toLowerCase()]))[0].r as { ok: boolean; id: string };
  expect(r.ok).toBe(true);
  if (cv.lien) await db.query("select rec_definir_cv($1,'lien',null,null,$2,1091,'RH')", [r.id, cv.lien]);
  if (cv.texte !== undefined) {
    const chemin = `${o}/${crypto.randomUUID()}.pdf`;
    await db.query("select rec_definir_cv($1,'pdf',$2,'cv.pdf',null,1091,'RH')", [r.id, chemin]);
    await db.query("select cv_enregistrer_texte($1, null, $2, true, $3)", [r.id, chemin, cv.texte]);
  }
  return r.id;
}

beforeAll(async () => {
  db = await baseEntretiens();
  brancherClient(db);
  offre = await offrePubliee(db, { intitule: "Gestionnaire paie", competences: ["SIRH", "Paie"] });
  offre1094 = await offrePubliee(db, { intitule: "Responsable paie", id_manager: "1094", competences: ["Paie"] });
  ids.samir = await carte(offre, "TEST", "Samir", { texte: "Gestionnaire paie. SIRH Oracle, paie de 120 salariés, recrutement des saisonniers, communication interne." });
  ids.christophe = await carte(offre, "FONTAINE", "Christophe", { texte: "Assistant RH : SIRH et paie." });
  ids.lea = await carte(offre, "MARCHAND", "Léa", { lien: "https://example.org/cv-lea" });
  ids.nadia = await carte(offre1094, "TEST", "Nadia", { texte: "Mise en place de la GPEC dans une PME." });
}, 90000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); });

const lignes = async (c: ReturnType<typeof ctxRec>, d: Record<string, unknown>) => {
  const r = await rechercherCandidatures(c, d);
  if (r.statut !== "ok") throw new Error(JSON.stringify(r));
  return r.liste;
};

describe("RG-REC-56 à 58 : pourcentage sur la liste, le Kanban et la fiche", () => {
  it("liste : Samir 67 %, Christophe 33 %, Léa « Non calculé : CV en lien » ; jamais les mots ni le texte du CV", async () => {
    const l = await lignes(RH, { offres: [offre] });
    const par = Object.fromEntries(l.lignes.map((x) => [x.prenom, x.correspondance]));
    expect(par).toEqual({
      Samir: { etat: "calcule", pourcentage: 67 }, Christophe: { etat: "calcule", pourcentage: 33 }, "Léa": { etat: "non_calcule", raison: "cv_lien" },
    });
    expect(JSON.stringify(l)).not.toMatch(/saisonniers|Oracle|trouves|manquants/);
  });
  it("Kanban : badge sur chaque carte, sans mot trouvé", async () => {
    const k = await kanbanDe(M1002, offre);
    expect(k.statut).toBe("ok");
    if (k.statut !== "ok") return;
    expect(k.kanban.cartes.find((c) => c.prenom === "Samir")?.correspondance).toEqual({ etat: "calcule", pourcentage: 67 });
    expect(JSON.stringify(k)).not.toMatch(/saisonniers|trouves/);
  });
  it("fiche (critère de RG-REC-58) : 67 %, trouvés et manquants, jamais le texte du CV", async () => {
    const f = await ficheCandidat(M1002, ids.samir);
    expect(f.statut).toBe("ok");
    if (f.statut !== "ok") return;
    expect(f.fiche.correspondance).toEqual({ etat: "calcule", pourcentage: 67, trouves: ["SIRH", "Paie", "Communication", "Recrutement"], manquants: ["GPEC", "Gestion admin RH"] });
    expect(JSON.stringify(f)).not.toMatch(/saisonniers|Oracle/);
  });
  it("ACV-02 : 1094 (non rattaché) n'obtient ni la fiche ni le pourcentage", async () => {
    expect(await ficheCandidat(M1094, ids.samir)).toEqual({ statut: "refuse" });
    expect(await kanbanDe(M1094, offre)).toEqual({ statut: "refuse" });
  });
});

describe("RG-FIL-19 et 20 : filtre et tri « Correspondance »", () => {
  it("« 50 % et plus » : Samir seul ; Léa non calculée comptée, jamais écartée en silence ; « Afficher » la rajoute", async () => {
    const l = await lignes(RH, { offres: [offre], correspondance: 50 });
    expect(l.lignes.map((x) => x.prenom)).toEqual(["Samir"]);
    expect(l.nonCalculeesEcartees).toBe(1);
    const avec = await lignes(RH, { offres: [offre], correspondance: 50, nonCalculees: true });
    expect(avec.lignes.map((x) => x.prenom).sort()).toEqual(["Léa", "Samir"]);
  });
  it("seuil inconnu (60, 101, « 50 ») refusé, jamais ignoré", async () => {
    for (const v of [60, 101, "50"]) expect((await rechercherCandidatures(RH, { correspondance: v })).statut).toBe("echec");
  });
  it("tri « correspondance » : Samir, Christophe, puis Léa (non calculée) ; le tri par défaut reste par nom", async () => {
    expect((await lignes(RH, { offres: [offre], tri: "correspondance" })).lignes.map((x) => x.prenom)).toEqual(["Samir", "Christophe", "Léa"]);
    expect((await lignes(RH, { offres: [offre] })).lignes.map((x) => x.nom)).toEqual(["FONTAINE", "MARCHAND", "TEST"]);
  });
  it("Kanban : seuil 25 → Samir et Christophe, Léa comptée à part", async () => {
    const r = await rechercherDansKanban(M1002, offre, { correspondance: 25 });
    expect(r.statut).toBe("ok");
    if (r.statut !== "ok") return;
    expect(r.retenus.sort()).toEqual([ids.samir, ids.christophe].sort());
    expect(r.nonCalculeesEcartees).toBe(1);
  });
});

describe("RG-FIL-21 : recherche dans le texte des CV", () => {
  it("« saisonniers » sort Samir, avec l'extrait « Trouvé dans le CV » et le mot en gras", async () => {
    const l = await lignes(RH, { mots: ["saisonniers"] });
    expect(l.lignes.map((x) => x.prenom)).toEqual(["Samir"]);
    const e = l.lignes[0].extraitCv!;
    expect(e.filter((m) => m.fort).map((m) => m.texte)).toEqual(["saisonniers"]);
    expect(e.map((m) => m.texte).join("").length).toBeLessThanOrEqual(162);
  });
  it("Kanban : extrait renvoyé pour la carte trouvée dans le CV", async () => {
    const r = await rechercherDansKanban(M1002, offre, { mots: ["oracle"] });
    expect(r.statut === "ok" && r.retenus).toEqual([ids.samir]);
    expect(r.statut === "ok" && Object.keys(r.extraits)).toEqual([ids.samir]);
  });
  it("ACV-04 : un manager ne trouve jamais un CV hors de ses offres (1002 cherche « gpec », présent seulement dans un CV de l'offre de 1094)", async () => {
    expect((await lignes(M1002, { mots: ["gpec"] })).lignes).toEqual([]);
    expect((await lignes(M1094, { mots: ["gpec"] })).lignes.map((x) => x.prenom)).toEqual(["Nadia"]);
  });
  it("ACV-M3 : mot sensible refusé avant toute lecture des CV", async () => {
    expect(await rechercherCandidatures(RH, { mots: ["handicap"] })).toMatchObject({ statut: "echec", code: "FIL_MOT_SENSIBLE" });
  });
});

describe("RG-FIL-21 et 22 : vivier (RH_ADMIN seulement)", () => {
  let fiche = "";
  beforeAll(async () => {
    const offreAncienne = await offrePubliee(db, { intitule: "Assistant RH", competences: ["Paie"] });
    const r = (await q(db, "select rec_creer_candidature($1,'VIVIER','Inès','ines.vivier@example.org',null,'LinkedIn', public.date_du_jour_paris(), '{}',1091,'RH') as r", [offreAncienne]))[0].r as { id: string };
    await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre',null,null)", [r.id]);
    const v = (await q(db, "select viv_ajouter($1,'email','{RH}'::text[], public.date_du_jour_paris(), 1091, 'RH', 'pdf', 'vivier/ines.pdf', 'cv.pdf', null) as r", [r.id]))[0].r as { ok: boolean; id?: string; fiche?: string };
    fiche = String((await q(db, "select id from vivier_fiches where email='ines.vivier@example.org'"))[0].id);
    void v;
    await db.query("select cv_enregistrer_texte(null, $1, 'vivier/ines.pdf', true, 'Chargée de mission GPEC et SIRH, entretiens professionnels.')", [fiche]);
  });
  it("recherche « gpec » : la fiche sort avec « Trouvé dans le CV »", async () => {
    const { listeVivier } = await import("@/lib/recrutement/vivier");
    const r = await listeVivier(RH, { mots: ["gpec"] });
    expect(r.statut).toBe("ok");
    if (r.statut !== "ok") return;
    expect(r.vivier.lignes.map((x) => x.prenom)).toContain("Inès");
    expect(r.vivier.lignes.find((x) => x.prenom === "Inès")?.extraitCv?.some((m) => m.fort && m.texte === "GPEC")).toBe(true);
  });
  it("« Comparer à l'offre : Gestionnaire paie » : 2 mots-clés sur 6 (SIRH, GPEC) → 33 % ; sans offre choisie : aucun pourcentage", async () => {
    const { listeVivier } = await import("@/lib/recrutement/vivier");
    const avec = await listeVivier(RH, { comparer: offre });
    expect(avec.statut === "ok" && avec.vivier.lignes.find((x) => x.prenom === "Inès")?.correspondance).toEqual({ etat: "calcule", pourcentage: 33 });
    const sans = await listeVivier(RH, {});
    expect(sans.statut === "ok" && sans.vivier.lignes.find((x) => x.prenom === "Inès")?.correspondance).toBeUndefined();
  });
  it("M-ACV-10 : seuil ou tri « correspondance » sans offre choisie, ou offre inconnue : refus", async () => {
    const { listeVivier } = await import("@/lib/recrutement/vivier");
    expect((await listeVivier(RH, { correspondance: 50 })).statut).toBe("echec");
    expect((await listeVivier(RH, { tri: "correspondance" })).statut).toBe("echec");
    expect((await listeVivier(RH, { comparer: "00000000-0000-4000-8000-000000000000" })).statut).toBe("echec");
  });
  it("ACV-04, ACV-05 : un manager n'a jamais accès au vivier, même avec « Comparer à l'offre »", async () => {
    const { listeVivier } = await import("@/lib/recrutement/vivier");
    expect(await listeVivier(M1002, { comparer: offre, mots: ["gpec"] })).toEqual({ statut: "refuse" });
  });
});
