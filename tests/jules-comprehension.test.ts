// @vitest-environment node
/**
 * Moteur de compréhension de Jules (chantier D-099) : normalisation, synonymes, fautes courantes, proximité, précision, petites phrases, déterminisme.
 * Aucune IA, aucun hasard : mêmes entrées, mêmes sorties.
 */
import { describe, expect, it } from "vitest";
import { classer, departager, distance, indiceVariante, jetons, memeMot, proximite, SEUIL } from "@/lib/assistant/comprehension";
import { CONVERSATION, varianteDe } from "@/lib/assistant/conversation";
import { comprendre } from "@/lib/assistant/moteur";
import { NEUTRE, demander } from "./aides-assistant-fiches";

const code = (q: string, profil: "RH_ADMIN" | "MANAGER" | "COLLABORATEUR" = "COLLABORATEUR", vue: "rh" | "manager" | "collaborateur" = "collaborateur") => {
  const c = comprendre(q, profil, vue);
  return !c ? null : c.type === "fiche" ? c.fiche.code : c.type === "intention" ? c.intention.code : c.type === "conversation" ? c.phrase.code : c.type === "identite" ? c.sujet.code : "PRECISION";
};

describe("Normalisation : casse, accents, ponctuation, pluriels", () => {
  it("la même phrase écrite autrement donne les mêmes mots", () => {
    expect(jetons("Comment POSER un CONGÉ ?!")).toEqual(jetons("comment poser un conge"));
    expect(jetons("Où est l'offre d'emploi ???")).toEqual(jetons("ou est l offre d emploi"));
    expect(jetons("Mes congés")).toEqual(jetons("mon conge"));
  });
  it("synonymes : « vacances » = congé, « supprimer » = annuler, « responsable » = manager", () => {
    expect(jetons("poser des vacances")).toEqual(jetons("poser un congé"));
    expect(jetons("supprimer")).toEqual(jetons("annuler"));
    expect(jetons("mon responsable")).toEqual(jetons("mon manager"));
  });
});

describe("Fautes courantes : distance d'édition bornée", () => {
  it("distance de Levenshtein, arrêtée à la borne", () => {
    expect(distance("conge", "conge")).toBe(0);
    expect(distance("recrutement", "recrutemnt")).toBe(1);
    expect(distance("absence", "abcense", 2)).toBe(2);
    expect(distance("abc", "xyzuvw", 2)).toBeGreaterThan(2);
  });
  it("une faute de frappe est tolérée sur les mots de 4 lettres et plus, jamais sur les mots courts ni les nombres", () => {
    expect(memeMot("recrutemnt", "recrutement")).toBe(true);
    expect(memeMot("ofre", "offre")).toBe(true);
    expect(memeMot("rtt", "rth")).toBe(false);
    expect(memeMot("1004", "1005")).toBe(false);
    expect(memeMot("solde", "poser")).toBe(false);
  });
  it("des questions fautives retrouvent leur sujet", () => {
    expect(code("comment poser un conger", "COLLABORATEUR")).toBe("FICHE_09");
    expect(code("ou crer une ofre", "RH_ADMIN", "rh")).toBe("FICHE_01");
    expect(code("comment anuler une abscence", "COLLABORATEUR")).toBe("J-GTA-08");
    expect(code("qui est mon manger", "COLLABORATEUR")).toBe("J-ID-01");
  });
});

describe("Score de proximité déterministe", () => {
  it("1 pour une phrase identique, 0 sans mot commun, et la même valeur à chaque appel", () => {
    expect(proximite(jetons("poser un conge"), jetons("poser un conge"))).toBe(1);
    expect(proximite(jetons("poser un conge"), jetons("rattacher un manager"))).toBe(0);
    const a = classer("annuler une absence", [{ valeur: "x", formulations: ["annuler un conge", "supprimer une demande"] }]);
    const b = classer("annuler une absence", [{ valeur: "x", formulations: ["annuler un conge", "supprimer une demande"] }]);
    expect(a).toEqual(b);
  });
  it("sujet net, précision à deux choix, ou rien", () => {
    const cand = [{ valeur: "A", formulations: ["poser un conge"] }, { valeur: "B", formulations: ["annuler un conge"] }, { valeur: "C", formulations: ["importer le fichier"] }];
    expect(departager(classer("poser un congé", cand))).toMatchObject({ type: "sujet", valeur: "A" });
    expect(departager(classer("congé", cand))).toEqual({ type: "precision", choix: ["A", "B"] });
    expect(departager(classer("quel temps fait-il", cand))).toEqual({ type: "rien" });
    expect(SEUIL).toBeGreaterThan(0.5);
  });
});

describe("Précision à deux choix et question non comprise (service)", () => {
  it("un mot vague proche de deux sujets : une question en une phrase, sans puce, avec deux choix ouverts à la personne", async () => {
    const r = await demander("collab", "congé");
    expect(r.statut).toBe("ok");
    expect(r.lignes).toEqual([]);
    expect(r.texte.match(/«/g)).toHaveLength(2);
    expect(r.texte).toMatch(/\?$/);
  });
  it("rien de reconnu : UN seul exemple, jamais la liste", async () => {
    const r = await demander("collab", "quel temps fait-il à Paris");
    expect(r.statut).toBe("inconnue");
    expect(r.lignes).toHaveLength(1);
  });
});

describe("Petites phrases (J-CONV) : texte fixe, variantes déterministes, tous les rôles", () => {
  const cas: [string, string][] = [
    ["Coucou Jules", "J-CONV-01"], ["bonjour", "J-CONV-01"], ["SALUT !", "J-CONV-01"], ["ça va ?", "J-CONV-02"], ["merci", "J-CONV-03"], ["mercii jules", "J-CONV-03"],
    ["au revoir", "J-CONV-04"], ["à bientôt", "J-CONV-04"], ["qui es-tu ?", "J-CONV-05"], ["tu es un robot ?", "J-CONV-05"], ["tu es sympa", "J-CONV-07"],
    ["je suis perdu", "J-CONV-08"], ["génial", "J-CONV-09"], ["je n'ai pas compris", "J-CONV-11"], ["t'es nul", "J-CONV-12"],
  ];
  it("chaque petite phrase est reconnue", () => {
    for (const [q, c] of cas) expect(code(q), q).toBe(c);
  });
  it("la même réponse pour la même phrase (aucun hasard) ; 2 à 3 variantes par sujet ; aucun chiffre ni nom", async () => {
    for (const p of CONVERSATION) {
      expect(p.variantes.length, p.code).toBeGreaterThanOrEqual(2);
      expect(p.variantes.length, p.code).toBeLessThanOrEqual(3);
      for (const v of p.variantes) expect(v, p.code).not.toMatch(/\d/);
      for (const f of p.formulations) expect(varianteDe(p, f)).toBe(varianteDe(p, f));
    }
    expect(indiceVariante("Coucou Jules", 3)).toBe(indiceVariante("coucou   jules !", 3));
    const a = await demander("collab", "Coucou Jules");
    const b = await demander("collab", "Coucou Jules");
    expect(a).toEqual(b);
    expect(a.statut).toBe("ok");
  });
  it("plusieurs formulations donnent des variantes différentes quelque part (les variantes servent)", () => {
    const p = CONVERSATION.find((x) => x.code === "J-CONV-01")!;
    expect(new Set(p.formulations.map((f) => varianteDe(p, f))).size).toBeGreaterThan(1);
  });
  it("une salutation suivie d'une vraie question : la question gagne", () => {
    expect(code("bonjour, comment poser un congé ?")).toBe("FICHE_09");
    expect(code("merci, où voir mon solde")).toBe("J-GTA-05");
  });
  it("tous les rôles et toutes les vues reçoivent la même réponse à une petite phrase", async () => {
    const { PERSONNES } = await import("./aides-assistant-fiches");
    const reponses = await Promise.all((Object.keys(PERSONNES) as (keyof typeof PERSONNES)[]).map((q) => demander(q, "merci")));
    for (const r of reponses) expect(r).toEqual(reponses[0]);
    expect(reponses[0].texte).not.toBe(NEUTRE);
  });
});
