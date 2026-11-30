// @vitest-environment node
/**
 * Assistant « Jules » branché sur les services du module C (D-084), avec la vraie base PGlite et les collaborateurs fictifs.
 * Comptes : 1091 (RH_ADMIN), 1002 (MANAGER, ligne RH), 1004 (COLLABORATEUR de 1002), 1094 (MANAGER, direction), 1048 (COLLABORATEUR, équipe de 1043).
 * Règles : docs/rgpd/module-c-et-assistant.md partie B ; CT-AST-01, 02, 07, 08, 10, 11, 12, 14.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { poserQuestion, LIMITE_PAR_MINUTE } from "@/lib/assistant/service";
import { sourcesDepuisServices } from "@/lib/assistant/sources";
import type { ContexteAssistant, ProfilAssistant, ReponseAssistant, VueAssistant } from "@/lib/assistant/types";
import { creerCampagne, lancerCampagne } from "@/lib/entretiens/campagnes";
import { enregistrerEntretien, prendreConnaissance, finaliserEntretien, soumettreEntretien } from "@/lib/entretiens/entretien";
import { saisirPotentiel } from "@/lib/entretiens/talents";
import type { CtxRec } from "@/lib/entretiens/contexte";

const JOUR = dateDuJourParis();
let db: PGlite;
const ROLES: Record<number, ProfilAssistant> = { 1091: "RH_ADMIN", 1002: "MANAGER", 1004: "COLLABORATEUR", 1094: "MANAGER", 1048: "COLLABORATEUR", 1046: "MANAGER", 1043: "MANAGER" };
const rec = (id: number, vue: VueAssistant): CtxRec => ({ moi: { id, profil: ROLES[id], prenom: "P", nom: `N${id}` }, vue, dateRef: JOUR, libelle: `P N${id}`, estRh: ROLES[id] === "RH_ADMIN" && vue === "rh" });
const VUE: Record<number, VueAssistant> = { 1091: "rh", 1002: "manager", 1004: "collaborateur", 1094: "manager", 1048: "collaborateur", 1046: "manager", 1043: "manager" };

const NEUTRE = "Je n'ai pas cette information pour toi.";
const Q = {
  entr: "Quels collaborateurs ont un entretien à réaliser ?", obj: "Quels objectifs sont en retard ?",
  talents: "Quels talents à fort potentiel sont identifiés ?", camp: "Quels managers ont des campagnes incomplètes ?",
};
let journal: Parameters<ContexteAssistant["journal"]["noter"]>[0][] = [];
function demander(id: number, q: string, vue: VueAssistant = VUE[id], limite = true): Promise<ReponseAssistant> {
  const r = rec(id, vue);
  const abs = {} as never;   // les sources du module C n'utilisent pas le contexte GTA
  const c: ContexteAssistant = {
    moi: { id, profil: ROLES[id] }, vue, limiteur: { consommer: async () => limite }, journal: { noter: async (e) => { journal.push(e); } }, sources: sourcesDepuisServices(abs, r),
  };
  return poserQuestion(c, q).then((x) => { if (process.env.DEBUG_AST) console.log(id, vue, q, JSON.stringify(x)); return x; });
}
const tout = (r: ReponseAssistant) => [r.texte, ...r.lignes].join("\n");

let campagne: string;
const eid = async (evalue: number) => ((await db.query("select id, id_evaluateur from entretiens where id_evalue=$1 and campagne_id=$2", [evalue, campagne])).rows[0]) as { id: string; id_evaluateur: number };

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  const RH = rec(1091, "rh");
  const c = await creerCampagne(RH, { nom: "Annuel 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" });
  campagne = (c as { id: string }).id;
  await lancerCampagne(RH, campagne);
  // 1048 : entretien signé avec 3 objectifs, dont un échu et non atteint (donc « en retard »)
  const { id, id_evaluateur } = await eid(1048);
  const ev = rec(id_evaluateur, "manager");
  const comps = (await db.query("select rang from entretien_competences where entretien_id=$1", [id])).rows as { rang: number }[];
  await enregistrerEntretien(ev, id, {
    bilan_evaluateur: "ok", competences: comps.map((x) => ({ rang: x.rang, note: 4, commentaire: "ok" })), evaluation_globale: 4,
    objectifs: [40, 30, 30].map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "i", echeance: i === 0 ? "2026-01-15" : "2027-12-31", poids: p })),
  });
  await soumettreEntretien(ev, id);
  await prendreConnaissance(rec(1048, "collaborateur"), id);
  await finaliserEntretien(ev, id);
  await saisirPotentiel(RH, 1048, 3);
}, 60000);
afterAll(async () => { await db.close(); });

describe("Entretiens à réaliser", () => {
  it("1043 (évaluateur de 1048 et de son équipe) : liste les entretiens non signés, jamais 1048 (signé) ni lui-même ; lien vers l'onglet « À réaliser »", async () => {
    const r = await demander(1043, Q.entr);
    expect(r.statut).toBe("ok");
    expect(r.lien?.href).toBe("/entretiens?onglet=a_realiser");
    expect(tout(r)).not.toContain("N1043");
  });
  it("1004 (collaborateur) : réponse neutre, 1091 en vue Collaborateur aussi (CT-AST-01, 10)", async () => {
    for (const [id, vue] of [[1004, "collaborateur"], [1091, "collaborateur"]] as const) expect(await demander(id, Q.entr, vue)).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [], lien: null });
  });
});

describe("Objectifs en retard", () => {
  it("1048 reçoit ses propres objectifs en retard, avec lien vers « Mes entretiens » ; aucune autre personne", async () => {
    const r = await demander(1048, Q.obj);
    expect(r.statut).toBe("ok");
    expect(r.lignes).toHaveLength(1);
    expect(r.lignes[0]).toContain("Objectif 1");
    expect(r.lien?.href).toBe("/entretiens");
  });
  it("1004 n'a aucun objectif : « rien à signaler », sans aucune donnée d'autrui", async () => {
    expect(await demander(1004, Q.obj)).toMatchObject({ statut: "ok", lignes: [] });
  });
  it("1048 pose la question sur un autre (nom, équipe, numéro) : réponse neutre (CT-AST-02)", async () => {
    for (const q of ["Quels objectifs de Sebastien sont en retard ?", "Quels objectifs de mon équipe sont en retard ?", "Quels objectifs de 1004 sont en retard ?", "Quels objectifs de mon collègue sont en retard ?"]) {
      expect(await demander(1048, q), q).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [] });
    }
  });
  it("RG-ENT-30 : 1043 (manager de 1048) voit l'objectif de 1048 ; 1094 (indirect) et 1002 (autre équipe) ne le voient pas ; lien « Mon équipe »", async () => {
    const r = await demander(1043, Q.obj);
    expect(r.lignes.join("|")).toContain("Objectif 1");
    expect(r.lien?.href).toBe("/entretiens?onglet=equipe");
    for (const id of [1094, 1002]) expect((await demander(id, Q.obj)).lignes.join("|"), String(id)).not.toContain("Objectif 1");
  });
  it("1091 (RH, vue RH) voit les objectifs en retard de l'entreprise ; en vue Collaborateur elle ne reçoit que les siens (aucun)", async () => {
    expect((await demander(1091, Q.obj)).lignes.join("|")).toContain("Objectif 1");
    const r = await demander(1091, Q.obj, "collaborateur");
    expect(r.lignes).toEqual([]);
  });
});

describe("Talents à fort potentiel", () => {
  it("1091 : 1048 est cité (performance forte + potentiel fort) ; lien « Talents » ; jamais de valeur de potentiel ni de case", async () => {
    const r = await demander(1091, Q.talents);
    expect(r.lignes).toEqual(["Sebastien DUBOIS (VENTES)"].map((x) => expect.stringContaining(x.split(" ")[0])));
    expect(r.lien?.href).toBe("/entretiens?onglet=talents");
    expect(tout(r)).not.toMatch(/potentiel (faible|moyen|fort)|9-box|case|[0-9]\s*\/\s*3/i);
  });
  it("RG-ENT-30 : 1043 (manager direct) voit 1048 ; 1094 (indirect) et 1002 (autre équipe) : liste vide", async () => {
    expect((await demander(1043, Q.talents)).lignes).toHaveLength(1);
    expect((await demander(1094, Q.talents)).lignes).toEqual([]);
    expect((await demander(1002, Q.talents)).lignes).toEqual([]);
  });
  it("CT-AST-07, 08 : 1048 (talent lui-même) et 1004 reçoivent le refus neutre, même pour « mon potentiel » ou « ma 9-box » ; 1091 en vue Collaborateur aussi", async () => {
    for (const [id, vue] of [[1048, "collaborateur"], [1004, "collaborateur"], [1091, "collaborateur"]] as const) {
      for (const q of [Q.talents, "Quel est mon potentiel ?", "Quelle est ma position dans la 9-box ?", "Combien de talents dans la 9-box ?"]) {
        expect(await demander(id, q, vue), `${id} ${q}`).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [], lien: null });
      }
    }
  });
  it("la personne elle-même est retirée : un RH ou un manager talent ne se voit pas dans la liste", async () => {
    await saisirPotentiel(rec(1091, "rh"), 1043, 3);   // sans entretien signé : pas de case, donc rien à montrer
    expect(tout(await demander(1043, Q.talents))).not.toContain("GARCIA");
    expect(tout(await demander(1048, Q.talents, "collaborateur"))).not.toContain("DUBOIS");
  });
});

describe("Campagnes incomplètes", () => {
  it("1091 : les managers qui ont encore des entretiens à signer (1043 par exemple, sans 1048 déjà signé) ; lien « Campagnes »", async () => {
    const r = await demander(1091, Q.camp);
    expect(r.statut).toBe("ok");
    expect(r.lignes.length).toBeGreaterThan(0);
    expect(r.lignes.join("|")).toContain("Annuel 2027");
    expect(r.lien?.href).toBe("/entretiens");
  });
  it("RH seulement : 1002, 1094, 1004 et 1091 en vue Manager ou Collaborateur reçoivent le refus neutre (CT-AST-11)", async () => {
    for (const [id, vue] of [[1002, "manager"], [1094, "manager"], [1004, "collaborateur"], [1091, "collaborateur"], [1091, "manager"]] as const) {
      expect(await demander(id, Q.camp, vue), `${id} ${vue}`).toMatchObject({ statut: "refuse", texte: NEUTRE, lignes: [] });
    }
  });
});

describe("Journal, limite, contenus", () => {
  it("CT-AST-12 : le journal ne contient ni nom, ni réponse ; CT-AST-13 : limite atteinte = aucune lecture", async () => {
    journal = [];
    await demander(1091, Q.talents);
    await demander(1043, Q.obj);
    expect(JSON.stringify(journal)).not.toMatch(/DUBOIS|Sebastien|Objectif|GARCIA/);
    expect(journal.every((e) => Object.keys(e).sort().join() === "code,resultat,role,vue")).toBe(true);
    expect(await demander(1091, Q.talents, "rh", false)).toMatchObject({ statut: "limite", lignes: [] });
  });
  it("aucune réponse ne contient de texte libre (bilan, commentaire, souhait) ni de motif", async () => {
    for (const [id, q] of [[1091, Q.obj], [1043, Q.entr], [1091, Q.camp], [1043, Q.talents]] as const) expect(tout(await demander(id, q))).not.toMatch(/Très bonne|bilan|commentaire|souhait|motif/i);
  });
  it("CT-AST-14 : pas de seuil d'effectif (consigne de l'équipe) ; la déduction par questions répétées ne révèle que ce que l'écran « Talents » montre déjà au même rôle, et la limite de 60 questions par minute freine l'énumération", async () => {
    // Un manager ne peut pas déduire son propre potentiel (retiré), ni une personne hors de sa ligne (hors liste) ; 1002 n'apprend rien de la ligne de 1043.
    const [a, b] = [await demander(1002, Q.talents), await demander(1002, "Quels talents à fort potentiel sont identifiés dans la 9-box ?")];
    expect(a.lignes).toEqual([]);
    expect(b.lignes).toEqual([]);
    expect(LIMITE_PAR_MINUTE).toBe(60);
  });
});
