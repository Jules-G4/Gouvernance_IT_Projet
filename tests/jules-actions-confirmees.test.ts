/**
 * D-342 (Jules J4, niveau N2) : « Quelles demandes d'absence dois-je valider ? » ; « Valider » proposé pour les cas simples, exécuté
 * seulement après « Confirmer » par l'action serveur de l'écran (actionDecider). RH en vue Manager, collaborateur : réponse neutre sans lecture.
 */
import { describe, expect, it } from "vitest";
import { comprendre } from "@/lib/assistant/moteur";
import { poserQuestionTiroir } from "@/lib/assistant/service";
import type { ContexteAssistant, ProfilAssistant, Sources, VueAssistant } from "@/lib/assistant/types";

const Q = "Quelles demandes d'absence dois-je valider ?";
const NEUTRE = "Je n'ai pas cette information pour toi.";
type Ligne = { id: string; texte: string; confirmable: boolean };

function ctx(profil: ProfilAssistant, vue: VueAssistant, lignes: Ligne[] | null | "panne") {
  let lu = false;
  const absencesAValider: Sources["absencesAValider"] = async () => { lu = true; if (lignes === "panne") throw new Error("panne"); return lignes; };
  const c: ContexteAssistant = {
    moi: { id: 1002, profil }, vue, limiteur: { consommer: async () => true }, journal: { noter: async () => {} },
    sources: { soldes: async () => null, offresEnCours: async () => null, candidatsEnAttenteEntretien: async () => null, absencesAValider },
  };
  return { c, lu: () => lu };
}
const L = (n: number, confirmable = true): Ligne => ({ id: `0000000${n}-0000-4000-8000-000000000000`, texte: `Personne ${n} : Congés payés du 12/01/2027 au 14/01/2027 (3,0 j)`, confirmable });

describe("Reconnaissance (D-342)", () => {
  it("les formulations courantes donnent ABSENCES_A_VALIDER pour le manager", () => {
    for (const q of [Q, "Combien de demandes de congé à valider ?", "Quelles absences dois-je valider ?", "J'ai des demandes en attente dans mon équipe ?"]) {
      const k = comprendre(q, "MANAGER", "manager");
      expect(k?.type === "intention" ? k.intention.code : k?.type, q).toBe("ABSENCES_A_VALIDER");
    }
  });
  it("« Où valider les demandes de mon équipe ? » reste la fiche (navigation)", () => {
    expect(comprendre("Où valider les demandes de mon équipe ?", "MANAGER", "manager")?.type).toBe("fiche");
  });
});

describe("Réponse et actions (D-342)", () => {
  it("cas simples : une action « Valider » par demande, avec récapitulatif ; jamais conservée ; « Y aller » vers les demandes", async () => {
    const r = await poserQuestionTiroir(ctx("MANAGER", "manager", [L(1), L(2)]).c, Q);
    expect(r.texte).toBe("Demandes à valider : 2.");
    expect(r.lignes).toEqual([]);
    expect(r.actions).toEqual([L(1), L(2)].map((x) => ({ type: "valider-absence", id: x.id, libelle: "Valider", recap: x.texte })));
    expect(r.lien?.href).toBe("/absences/a-valider");
    expect(r.chemin).toBe("valider");
    expect(r.memoire).toBeNull();
  });
  it("cas non simples (solde, télétravail, réserve, arrêt) : pas d'action, à traiter à l'écran ; 5 demandes au plus", async () => {
    const r = await poserQuestionTiroir(ctx("RH_ADMIN", "rh", [L(1), L(2, false), L(3), L(4), L(5), L(6)]).c, Q);
    expect(r.texte).toBe("Demandes à valider : 6 (5 affichées). Celles-ci se traitent à l'écran (solde, télétravail, réserve ou arrêt) :");
    expect(r.lignes).toEqual([L(2).texte]);
    expect(r.actions?.map((a) => a.id)).toEqual([L(1), L(3), L(4), L(5)].map((x) => x.id));
  });
  it("aucune demande : le dit, sans action", async () => {
    const r = await poserQuestionTiroir(ctx("MANAGER", "manager", []).c, Q);
    expect(r.texte).toBe("Aucune demande d'absence à valider : tout est à jour.");
    expect(r.actions).toBeUndefined();
  });
  it("service refusé ou en panne : réponse neutre, sans action", async () => {
    for (const l of [null, "panne"] as const) {
      const r = await poserQuestionTiroir(ctx("MANAGER", "manager", l).c, Q);
      expect(r.texte).toBe(NEUTRE);
      expect(r.actions).toBeUndefined();
    }
  });
  it("collaborateur, manager ou RH en vue Collaborateur, RH en vue Manager : réponse neutre SANS lecture", async () => {
    for (const [p, v] of [["COLLABORATEUR", "collaborateur"], ["MANAGER", "collaborateur"], ["RH_ADMIN", "collaborateur"], ["RH_ADMIN", "manager"]] as const) {
      const x = ctx(p, v, [L(1)]);
      const r = await poserQuestionTiroir(x.c, Q);
      expect(r.texte, `${p}/${v}`).toBe(NEUTRE);
      expect(x.lu()).toBe(false);
    }
  });
});
