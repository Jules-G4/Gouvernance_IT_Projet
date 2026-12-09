// @vitest-environment node
/** Socle des fiches de Jules Copilot (D-091) : choix fiche / donnée, radicaux « sauf », contrôle des liens contre le menu réel, neutre commun. */
import { describe, expect, it } from "vitest";
import { choisir, exemplesAide, lienAutorise, roleDuMenu, scoreFiche, FICHES, RH_SEUL, TOUS, type Fiche } from "@/lib/assistant/fiches";
import { INTENTIONS } from "@/lib/assistant/intentions";
import { entreesLaterales } from "@/components/coquille/navigation";

const f = (numero: number, groupes: string[][], extra: Partial<Fiche> = {}): Fiche => ({
  numero, code: `FICHE_${String(numero).padStart(2, "0")}`, exemple: `Question ${numero} ?`, questions: [], groupes, droits: TOUS, sources: [],
  contenu: () => ({ texte: `Réponse ${numero}` }), ...extra,
});

describe("Choix entre fiche et intention de données (D-091, piège n°1)", () => {
  const offre = f(1, [["creer", "offre"]], { droits: RH_SEUL });
  it("à égalité de score, la fiche gagne sur l'intention de données", () => {
    // « offre » + « emploi » = 2 radicaux côté données ; « creer » + « offre » = 2 côté fiche
    const c = choisir("Comment créer une offre d'emploi ?", [offre]);
    expect(c).toMatchObject({ type: "fiche" });
  });
  it("sans mot de la fiche, l'intention de données garde sa priorité", () => {
    expect(choisir("Quelles offres d'emploi sont en cours ?", [offre])).toMatchObject({ type: "intention", intention: { code: "RECRUTEMENTS_EN_COURS" } });
  });
  it("un groupe plus long que l'autre l'emporte, quel que soit son type", () => {
    const trois = f(2, [["ou", "est", "offre"]]);
    expect(choisir("Où est l'offre d'emploi ?", [trois])).toMatchObject({ type: "fiche" });
    const un = f(3, [["x", "y"]]);
    expect(choisir("Combien de jours de congés me reste-t-il ?", [un])).toMatchObject({ type: "intention", intention: { code: "CONGES_SOLDE" } });
  });
  it("un radical « sauf » écarte la fiche : la donnée garde sa priorité", () => {
    const poser = f(4, [["poser", "rtt"]], { sauf: ["combien", "rest"] });
    expect(choisir("Comment poser un RTT ?", [poser])).toMatchObject({ type: "fiche" });
    expect(choisir("Combien de RTT puis-je poser ?", [poser])).toMatchObject({ type: "intention", intention: { code: "CONGES_SOLDE" } });
    expect(scoreFiche("Combien de RTT puis-je poser ?", [poser])).toBeNull();
  });
  it("question inconnue : aucun choix", () => {
    expect(choisir("Quelle heure est-il ?", [offre])).toBeNull();
  });
});

describe("Garde-fous de la base de fiches", () => {
  it("chaque groupe de radicaux compte au moins 2 radicaux ; numéros et codes uniques", () => {
    for (const x of FICHES) for (const g of x.groupes) expect(g.length, `fiche ${x.numero}`).toBeGreaterThanOrEqual(2);
    expect(new Set(FICHES.map((x) => x.code)).size).toBe(FICHES.length);
    expect(new Set(FICHES.map((x) => x.numero)).size).toBe(FICHES.length);
  });
  it("aucun code de fiche n'entre en conflit avec un code d'intention", () => {
    const codes = new Set(INTENTIONS.map((i) => i.code as string));
    for (const x of FICHES) expect(codes.has(x.code)).toBe(false);
  });
});

describe("Liens contrôlés contre le menu réel", () => {
  it("le rôle du menu suit la vue (la vue plafonne le profil)", () => {
    expect(roleDuMenu("RH_ADMIN", "rh")).toBe("RH_ADMIN");
    expect(roleDuMenu("RH_ADMIN", "collaborateur")).toBe("COLLABORATEUR");
    expect(roleDuMenu("MANAGER", "manager")).toBe("MANAGER");
    expect(roleDuMenu("MANAGER", "collaborateur")).toBe("COLLABORATEUR");
    expect(roleDuMenu("COLLABORATEUR", "collaborateur")).toBe("COLLABORATEUR");
  });
  it("un lien n'est donné que si la rubrique est dans le menu de la personne", () => {
    // D-099 : « Imports » n'est plus dans le menu ; l'exemple du mécanisme est « Collaborateurs » (RH et manager, jamais le collaborateur)
    const liste = { href: "/collaborateurs", libelle: "Ouvrir Collaborateurs", menu: "/collaborateurs" };
    expect(entreesLaterales("RH_ADMIN", null).some((e) => e.href === "/collaborateurs")).toBe(true);
    expect(lienAutorise(liste, "RH_ADMIN", "rh")).toEqual({ href: "/collaborateurs", libelle: "Ouvrir Collaborateurs" });
    expect(lienAutorise(liste, "RH_ADMIN", "collaborateur")).toBeNull();
    expect(lienAutorise(liste, "MANAGER", "manager")).toEqual({ href: "/collaborateurs", libelle: "Ouvrir Collaborateurs" });
    expect(lienAutorise(liste, "MANAGER", "collaborateur")).toBeNull();
    expect(lienAutorise(liste, "COLLABORATEUR", "collaborateur")).toBeNull();
    expect(lienAutorise(null, "RH_ADMIN", "rh")).toBeNull();
  });
});

describe("Liste d'aide", () => {
  it("ajoute les fiches autorisées après les questions de données, selon le rôle et la vue", () => {
    const rh = f(1, [["a", "b"]], { droits: RH_SEUL });
    const tous = f(2, [["c", "d"]]);
    expect(exemplesAide("COLLABORATEUR", "collaborateur", [rh, tous])).toEqual(["Combien de jours de congés me reste-t-il ?", "Quels objectifs sont en retard ?", "Y a-t-il un problème ?", "Que sais-tu faire ?", "Question 2 ?"]);
    expect(exemplesAide("RH_ADMIN", "rh", [rh, tous]).slice(-2)).toEqual(["Question 1 ?", "Question 2 ?"]);
    expect(exemplesAide("RH_ADMIN", "collaborateur", [rh, tous])).not.toContain("Question 1 ?");
  });
});
