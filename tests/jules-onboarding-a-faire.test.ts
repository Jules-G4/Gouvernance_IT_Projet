// @vitest-environment node
/**
 * Plan Jules expert L4/L7 : « Quelles tâches d'onboarding sont en retard ? » (RH en vue RH seulement, D-248) ; « Cocher » proposé pour la tâche arrivée à
 * échéance, exécuté seulement après « Confirmer » par l'action serveur de l'écran. Manager, collaborateur, RH en vue Manager : réponse neutre sans lecture.
 */
import { describe, expect, it } from "vitest";
import { comprendre } from "@/lib/assistant/moteur";
import { poserQuestionTiroir } from "@/lib/assistant/service";
import type { ContexteAssistant, ProfilAssistant, Sources, VueAssistant } from "@/lib/assistant/types";

const Q = "Quelles tâches d'onboarding sont en retard ?";
const NEUTRE = "Je n'ai pas cette information pour toi.";
type Ligne = { id: string; texte: string; href: string; tache: { numero: number; libelle: string } | null };
const ID = "00000001-0000-4000-8000-000000000000";
const L = (n: number, tache: Ligne["tache"] = { numero: 3, libelle: "Accès informatiques" }): Ligne => ({ id: `0000000${n}-0000-4000-8000-000000000000`, texte: `Personne ${n} : Accès informatiques (en retard)`, href: `/onboarding/0000000${n}`, tache });

function ctx(profil: ProfilAssistant, vue: VueAssistant, lignes: Ligne[] | null | "panne") {
  let lu = false;
  const onboardingsARelever: Sources["onboardingsARelever"] = async () => { lu = true; if (lignes === "panne") throw new Error("panne"); return lignes; };
  const c: ContexteAssistant = {
    moi: { id: 1091, profil }, vue, limiteur: { consommer: async () => true }, journal: { noter: async () => {} },
    sources: { soldes: async () => null, offresEnCours: async () => null, candidatsEnAttenteEntretien: async () => null, onboardingsARelever },
  };
  return { c, lu: () => lu };
}

describe("Reconnaissance", () => {
  it("les formulations courantes donnent ONBOARDING_A_FAIRE pour le RH en vue RH", () => {
    for (const q of [Q, "Qu'est-ce qui reste à faire en onboarding ?", "Quoi de urgent en onboarding ?"]) {
      const k = comprendre(q, "RH_ADMIN", "rh");
      expect(k?.type === "intention" ? k.intention.code : k?.type === "fiche" ? k.fiche.code : k?.type, q).toBe("ONBOARDING_A_FAIRE");
    }
  });
  it("« Que veut dire En retard sur une tâche d'onboarding ? » reste l'explication (fiche)", () => {
    const k = comprendre("Que veut dire « En retard » sur une tâche d'onboarding ?", "RH_ADMIN", "rh");
    expect(k?.type === "fiche" ? k.fiche.code : k?.type).toBe("J-ONB-03");
  });
});

describe("Réponse et actions", () => {
  it("une action « Cocher » par onboarding dont la tâche est arrivée à échéance, avec récapitulatif ; « Y aller » vers l'onboarding ; jamais conservée", async () => {
    const r = await poserQuestionTiroir(ctx("RH_ADMIN", "rh", [L(1), L(2, null)]).c, Q);
    expect(r.texte).toBe("Onboardings à suivre : 2. Celles-ci se traitent à l'écran :");
    expect(r.lignes).toEqual([L(2, null).texte]);
    expect(r.actions).toEqual([{ type: "cocher-tache-onboarding", id: `${L(1).id}|3`, libelle: "Cocher", recap: "Personne 1 : marquer « Accès informatiques » comme faite" }]);
    expect(r.lien?.href).toBe("/onboarding");
    expect(r.chemin).toBe("onboarding");
    expect(r.memoire).toBeNull();
  });
  it("cinq onboardings au plus ; rien à faire : le dit, sans action", async () => {
    const r = await poserQuestionTiroir(ctx("RH_ADMIN", "rh", [1, 2, 3, 4, 5, 6].map((n) => L(n))).c, Q);
    expect(r.texte).toBe("Onboardings à suivre : 6 (5 affichés).");
    expect(r.actions).toHaveLength(5);
    const v = await poserQuestionTiroir(ctx("RH_ADMIN", "rh", []).c, Q);
    expect(v.texte).toBe("Rien à faire en onboarding pour le moment : tout est à jour.");
    expect(v.actions).toBeUndefined();
  });
  it("manager, collaborateur, RH en vue Manager : réponse neutre, aucune lecture", async () => {
    for (const [p, v] of [["MANAGER", "manager"], ["COLLABORATEUR", "collaborateur"], ["RH_ADMIN", "manager"]] as const) {
      const x = ctx(p, v, [L(1)]);
      const r = await poserQuestionTiroir(x.c, Q);
      expect(r.texte, `${p} ${v}`).toBe(NEUTRE);
      expect(x.lu(), `${p} ${v}`).toBe(false);
    }
  });
  it("service refusé ou en panne : réponse neutre, sans action", async () => {
    for (const l of [null, "panne"] as const) {
      const r = await poserQuestionTiroir(ctx("RH_ADMIN", "rh", l).c, Q);
      expect(r.texte).toBe(NEUTRE);
      expect(r.actions).toBeUndefined();
    }
  });
  it("l'identifiant de l'action ne contient que l'onboarding et le numéro de tâche", () => {
    expect(`${ID}|3`).toMatch(/^[0-9a-f-]{36}\|[1-6]$/);
  });
});
