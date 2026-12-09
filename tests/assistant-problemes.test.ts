/**
 * Jules J1 « Y a-t-il un problème ? » (D-340, cadrage Jules agentique, section 0 bis « Détecter »).
 * Problèmes = lignes de blocage de la carte « À faire maintenant » (retard, refus, anomalie) ; 5 au plus ; jamais conservés ;
 * RH en vue Manager : réponse neutre (comme les autres données, ANO-CF-04) ; source refusée : réponse neutre.
 */
import { describe, expect, it } from "vitest";
import { estProbleme, problemesDe } from "@/lib/assistant/problemes";
import { comprendre } from "@/lib/assistant/moteur";
import { poserQuestionTiroir } from "@/lib/assistant/service";
import type { LigneFaire } from "@/lib/accueil-faire-maintenant";
import type { ContexteAssistant, ProfilAssistant, Sources, VueAssistant } from "@/lib/assistant/types";

const L = (id: string, extra: Partial<LigneFaire> = {}): LigneFaire => ({ id, ordre: 3, texte: `texte ${id}`, lien: { href: `/${id}`, libelle: "Voir" }, ...extra });
const NEUTRE = "Je n'ai pas cette information pour toi.";

describe("estProbleme (D-340)", () => {
  it("retard, refus et anomalies sont des problèmes ; tâches simples et informations n'en sont pas", () => {
    expect(estProbleme(L("objectifs-en-retard", { attention: true }))).toBe(true);
    expect(estProbleme(L("rappel-12", { ordre: 2 }))).toBe(true); // demande d'absence refusée
    expect(estProbleme(L("rappel-13", { information: true }))).toBe(false); // demande en attente : information
    expect(estProbleme(L("demande-d1", { ordre: 2 }))).toBe(true); // demande de recrutement refusée
    expect(estProbleme(L("demande-d2", { information: true }))).toBe(false); // acceptée
    expect(estProbleme(L("arrets-anomalie"))).toBe(true);
    expect(estProbleme(L("import-attente"))).toBe(true);
    expect(estProbleme(L("demandes-a-valider"))).toBe(false);
    expect(estProbleme(L("candidatures-nouveau"))).toBe(false);
  });
  it("garde l'ordre de la carte (actions d'abord, puis ordre de la spécification)", () => {
    const p = problemesDe([L("grilles-en-retard", { attention: true, ordre: 4 }), L("demandes-a-valider", { ordre: 1 }), L("rappel-1", { ordre: 2 })]);
    expect(p.map((x) => x.href)).toEqual(["/rappel-1", "/grilles-en-retard"]);
  });
});

describe("Reconnaissance (D-340)", () => {
  it("les formulations courantes donnent PROBLEMES", () => {
    for (const q of ["Y a-t-il un problème ?", "J'ai un problème", "Est-ce que quelque chose est bloqué ?", "Un souci de mon côté ?", "Suis-je en retard ?", "Qu'est-ce que je dois régler ?"]) {
      const k = comprendre(q, "COLLABORATEUR", "collaborateur");
      expect(k?.type === "intention" ? k.intention.code : k?.type, q).toBe("PROBLEMES");
    }
  });
  it("« Quels objectifs sont en retard ? » reste OBJECTIFS_EN_RETARD", () => {
    const k = comprendre("Quels objectifs sont en retard ?", "MANAGER", "manager");
    expect(k?.type === "intention" ? k.intention.code : k?.type).toBe("OBJECTIFS_EN_RETARD");
  });
});

function ctx(profil: ProfilAssistant, vue: VueAssistant, problemes?: Sources["problemes"]) {
  const notes: string[] = [];
  let lu = false;
  const c: ContexteAssistant = {
    moi: { id: 1004, profil }, vue,
    limiteur: { consommer: async () => true },
    journal: { noter: async (e) => { notes.push(`${e.code}:${e.resultat}`); } },
    sources: { soldes: async () => null, offresEnCours: async () => null, candidatsEnAttenteEntretien: async () => null,
      ...(problemes ? { problemes: async () => { lu = true; return problemes(); } } : {}) },
  };
  return { c, notes, lu: () => lu };
}
const SIX = Array.from({ length: 6 }, (_, i) => ({ texte: `Problème ${i + 1}`, href: `/p${i + 1}`, libelle: `Voir ${i + 1}` }));

describe("Réponse (D-340)", () => {
  it("liste 5 problèmes au plus, lien vers le premier, jamais conservée, journal en code", async () => {
    const x = ctx("COLLABORATEUR", "collaborateur", async () => SIX);
    const r = await poserQuestionTiroir(x.c, "Y a-t-il un problème ?");
    expect(r.statut).toBe("ok");
    expect(r.texte).toBe("J'ai repéré 6 points à régler (5 affichés). Commence par le premier :");
    expect(r.lignes).toHaveLength(5);
    expect(r.lien).toEqual({ href: "/p1", libelle: "Voir 1" });
    expect(r.memoire).toBeNull();
    expect(x.notes).toEqual(["PROBLEMES:ok"]);
  });
  it("aucun problème : le dit, sans lien", async () => {
    const r = await poserQuestionTiroir(ctx("MANAGER", "manager", async () => []).c, "Y a-t-il un problème ?");
    expect(r.texte).toBe("Aucun problème repéré : tout est en ordre de ton côté.");
    expect(r.lien).toBeNull();
  });
  it("source refusée ou en panne : réponse neutre", async () => {
    expect((await poserQuestionTiroir(ctx("RH_ADMIN", "rh", async () => null).c, "Y a-t-il un problème ?")).texte).toBe(NEUTRE);
    expect((await poserQuestionTiroir(ctx("RH_ADMIN", "rh", async () => { throw new Error("panne"); }).c, "Y a-t-il un problème ?")).texte).toBe(NEUTRE);
  });
  it("RH en vue Manager : réponse neutre SANS lecture (ANO-CF-04)", async () => {
    const x = ctx("RH_ADMIN", "manager", async () => SIX);
    const r = await poserQuestionTiroir(x.c, "Y a-t-il un problème ?");
    expect(r.texte).toBe(NEUTRE);
    expect(x.lu()).toBe(false);
  });
  it("les 5 couples (rôle, vue) autorisés reçoivent la réponse", async () => {
    for (const [p, v] of [["RH_ADMIN", "rh"], ["RH_ADMIN", "collaborateur"], ["MANAGER", "manager"], ["MANAGER", "collaborateur"], ["COLLABORATEUR", "collaborateur"]] as const) {
      expect((await poserQuestionTiroir(ctx(p, v, async () => SIX.slice(0, 1)).c, "Y a-t-il un problème ?")).texte, `${p}/${v}`).toBe("J'ai repéré 1 point à régler. Commence par le premier :");
    }
  });
});
