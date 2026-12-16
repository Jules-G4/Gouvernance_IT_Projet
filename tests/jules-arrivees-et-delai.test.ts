// @vitest-environment node
/**
 * Plan Jules expert L4 : « Qui arrive ce mois-ci ? » (dossiers d'onboarding) et « Quel est le délai d'embauche moyen ? » (carte Recrutement, RG-REC-36).
 * RH en vue RH seulement (D-248, RG-PIN-02) : manager, collaborateur et RH en vue Manager reçoivent la réponse neutre sans aucune lecture.
 */
import { describe, expect, it } from "vitest";
import { comprendre } from "@/lib/assistant/moteur";
import { poserQuestionTiroir } from "@/lib/assistant/service";
import type { ContexteAssistant, ProfilAssistant, Sources, VueAssistant } from "@/lib/assistant/types";

const NEUTRE = "Je n'ai pas cette information pour toi.";
type Arr = { id: string; texte: string; href: string }[];
type Delai = { jours: number | null; offres: number };

function ctx(profil: ProfilAssistant, vue: VueAssistant, arr: Arr | null | "panne", delai: Delai | null | "panne") {
  const lu = { arr: false, delai: false };
  const sources: Sources = {
    soldes: async () => null, offresEnCours: async () => null, candidatsEnAttenteEntretien: async () => null,
    arriveesDuMois: async () => { lu.arr = true; if (arr === "panne") throw new Error("panne"); return arr; },
    delaiEmbauche: async () => { lu.delai = true; if (delai === "panne") throw new Error("panne"); return delai; },
  };
  const c: ContexteAssistant = { moi: { id: 1091, profil }, vue, limiteur: { consommer: async () => true }, journal: { noter: async () => {} }, sources };
  return { c, lu };
}
const code = (q: string) => { const k = comprendre(q, "RH_ADMIN", "rh"); return k?.type === "intention" ? k.intention.code : k?.type === "fiche" ? k.fiche.code : k?.type; };

describe("Reconnaissance", () => {
  it("arrivées du mois", () => {
    for (const q of ["Qui arrive ce mois-ci ?", "Quelles arrivées ce mois-ci ?", "Qui arrive bientôt ?"]) expect(code(q), q).toBe("ARRIVEES_MOIS");
  });
  it("délai d'embauche moyen", () => {
    for (const q of ["Quel est notre délai d'embauche moyen ?", "Quel est le délai moyen de recrutement ?"]) expect(code(q), q).toBe("DELAI_EMBAUCHE");
  });
});

describe("Réponses", () => {
  it("arrivées : nombre, une ligne par dossier, lien onboarding, jamais conservée", async () => {
    const r = await poserQuestionTiroir(ctx("RH_ADMIN", "rh", [{ id: "a", texte: "Personne A : arrive le 17/12/2026 (Chargé de paie)", href: "/onboarding/a" }], null).c, "Qui arrive ce mois-ci ?");
    expect(r.texte).toBe("Arrivées ce mois-ci : 1.");
    expect(r.lignes).toEqual(["Personne A : arrive le 17/12/2026 (Chargé de paie)"]);
    expect(r.lien?.href).toBe("/onboarding");
    expect(r.memoire).toBeNull();
  });
  it("aucune arrivée : le dit", async () => {
    const r = await poserQuestionTiroir(ctx("RH_ADMIN", "rh", [], null).c, "Qui arrive ce mois-ci ?");
    expect(r.texte).toBe("Aucune arrivée prévue ce mois-ci.");
  });
  it("délai : jours en virgule, nombre d'offres ; pas assez d'offres : le dit", async () => {
    const r = await poserQuestionTiroir(ctx("RH_ADMIN", "rh", null, { jours: 38.5, offres: 6 }).c, "Quel est notre délai d'embauche moyen ?");
    expect(r.texte).toContain("38,5 jours");
    expect(r.texte).toContain("6 offres pourvues");
    const v = await poserQuestionTiroir(ctx("RH_ADMIN", "rh", null, { jours: null, offres: 0 }).c, "Quel est notre délai d'embauche moyen ?");
    expect(v.texte).toBe("Pas encore assez d'offres pourvues pour calculer un délai d'embauche moyen.");
  });
  it("manager, collaborateur, RH en vue Manager : neutre, aucune lecture", async () => {
    for (const [p, v] of [["MANAGER", "manager"], ["COLLABORATEUR", "collaborateur"], ["RH_ADMIN", "manager"]] as const) {
      for (const q of ["Qui arrive ce mois-ci ?", "Quel est notre délai d'embauche moyen ?"]) {
        const x = ctx(p, v, [], { jours: 1, offres: 1 });
        const r = await poserQuestionTiroir(x.c, q);
        expect(r.texte, `${p} ${v} ${q}`).not.toMatch(/Arrivées|Aucune arrivée|délai d'embauche moyen est/);
        expect(x.lu.arr || x.lu.delai, `${p} ${v} ${q}`).toBe(false);
      }
    }
  });
  it("service refusé ou en panne : neutre", async () => {
    for (const l of [null, "panne"] as const) {
      expect((await poserQuestionTiroir(ctx("RH_ADMIN", "rh", l, l).c, "Qui arrive ce mois-ci ?")).texte).toBe(NEUTRE);
      expect((await poserQuestionTiroir(ctx("RH_ADMIN", "rh", l, l).c, "Quel est notre délai d'embauche moyen ?")).texte).toBe(NEUTRE);
    }
  });
});
