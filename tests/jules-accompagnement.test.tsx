// @vitest-environment node
/** Accompagnement « Y aller » (D-100, étape 4) : liste fermée, droits, halo, bandeau, CT-AST-26. Le serveur reste l'autorité : « Y aller » n'est proposé que si le menu réel l'autorise. */
import { readFileSync } from "node:fs";
import { renderToStaticMarkup as rendre } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/app/(app)/assistant/actions", () => ({ poserQuestionTiroirAction: vi.fn(), rejouerCodeAction: vi.fn(), poserQuestionAction: vi.fn() }));
import { entreesLaterales } from "@/components/coquille/navigation";
import { FournisseurJules } from "@/components/jules/ContexteJules";
import TiroirJules from "@/components/jules/TiroirJules";
import { CHEMINS, REPERES_AUTORISES, adresseAvecRepere, etapeDe, nombreEtapes, repereDepuisParametre, sansParametre } from "@/lib/assistant/accompagnement";
import { CHAMPS_CREER_OFFRE } from "@/lib/assistant/guides-formulaires";
import { FICHES, roleDuMenu } from "@/lib/assistant/fiches";
import { cheminsAutorises, poserQuestionTiroir, rejouerParCode } from "@/lib/assistant/service";
import { JULES_TIROIR as T } from "@/lib/libelles-jules";
import { PERSONNES, contexteSansLecture, type Qui } from "./aides-assistant-fiches";

const Q: [string, string][] = [["creer-offre", "Où créer une offre ?"], ["poser-conge", "Comment poser un congé ?"], ["valider", "Où valider les demandes de mon équipe ?"], ["onboarding", "Où retrouver l'onboarding d'une nouvelle arrivée ?"], ["importer", "Où importer le fichier des collaborateurs ?"]];
const ATTENDU: Record<string, Qui[]> = { "creer-offre": ["rh"], "poser-conge": ["rhCollab", "managerCollab", "collab"], valider: ["rh", "manager"], onboarding: ["rh"], importer: ["rh"] };
/** Chemins ajoutés par le chantier D-099 (cibles « Y aller » des nouveaux sujets) : qui les reçoit, d'après les droits de leurs sujets et le menu réel. */
const ATTENDU_D099: Record<string, Qui[]> = {
  "suivre-absences": ["rhCollab", "managerCollab", "collab"],
  "historique-absences": ["rh", "manager"],
  delegation: ["rh"],
  accueil: ["rh", "manager"],
  "imports-a-traiter": ["rh"],
  "trouver-collaborateur": ["rh", "manager"],
  recrutement: ["rh", "rhCollab", "rhManager", "manager", "managerCollab", "collab"],
  "calendrier-recrutement": ["rh", "manager"],
  "creer-campagne": ["rh"],
  "people-analytics": ["rh"],
  "rapport-pa": ["rh"],
  "marche-pa": ["rh"],
  "demande-recrutement": ["manager"],
  "suivre-demande": ["manager"],
  "repondre-demande": ["rh"],
  vivier: ["rh"],
  "statistiques-recrutement": ["rh"],
  entretiens: ["rh", "rhCollab", "manager", "managerCollab", "collab"],
  talents: ["rh"],
};
const TOUS = Object.keys(PERSONNES) as Qui[];

describe("« Y aller » : proposé seulement si la matrice des droits l'autorise (rôle × vue)", () => {
  for (const [chemin, question] of Q) {
    it(`${chemin} : ${ATTENDU[chemin].join(", ")} seulement ; les autres : aucune proposition`, async () => {
      for (const qui of TOUS) {
        const r = await poserQuestionTiroir(contexteSansLecture(qui).c, question);
        if (ATTENDU[chemin].includes(qui)) expect(r.chemin, qui).toBe(chemin);
        else expect(r.chemin, qui).toBeUndefined();
      }
    });
  }
  it("le rejeu par code propose le même chemin ; le chemin vient du serveur, jamais d'une valeur reçue", async () => {
    expect((await rejouerParCode(contexteSansLecture("rh").c, "FICHE_01")).chemin).toBe("creer-offre");
    expect((await rejouerParCode(contexteSansLecture("collab").c, "FICHE_09")).chemin).toBe("poser-conge");
    expect((await rejouerParCode(contexteSansLecture("rhManager").c, "FICHE_09")).chemin).toBeUndefined();
  });
  it("la première étape de chaque chemin proposé est une entrée du menu réel de la personne, ou une page de son parcours (jamais une cible interdite)", () => {
    for (const f of FICHES.filter((x) => x.chemin)) for (const qui of TOUS) {
      const p = PERSONNES[qui];
      const menu = entreesLaterales(roleDuMenu(p.profil, p.vue), null).map((e) => e.href);
      const e1 = etapeDe(f.chemin!, 1)!;
      const r = f.contenu(p.profil, p.vue);
      if (!r.lien) continue; // sans lien autorisé, pas de « Y aller »
      if (e1.zone === "menu") {
        const autorise = f.droits.some((d) => d.profil === p.profil && d.vue === p.vue);
        if (autorise) expect(menu, `${f.code} ${qui}`).toContain(e1.cible);
      }
    }
  });
});

describe("Liste fermée de repères et adresse (CT-AST-26)", () => {
  it("les 5 chemins d'origine : étapes, 2 pages pour créer une offre, poser un congé, onboarding et importer ; 1 pour valider ; plus les 12 du chantier D-099", () => {
    expect(Object.keys(CHEMINS).sort()).toEqual(["creer-offre", "importer", "onboarding", "poser-conge", "valider", ...Object.keys(ATTENDU_D099)].sort());
    expect([nombreEtapes("creer-offre"), nombreEtapes("poser-conge"), nombreEtapes("onboarding"), nombreEtapes("valider"), nombreEtapes("importer")]).toEqual([3, 5, 5, 2, 3]); // creer-offre : 2 étapes de navigation + 1 panneau « Remplis les champs » (D-640)
    expect(REPERES_AUTORISES.filter((r) => /^(creer-offre|poser-conge|valider|onboarding|importer)-\d+$/.test(r))).toHaveLength(18); // + guides de fin de parcours (19/12) // D-099 : « importer » passe de 1 à 2 étapes
    expect(REPERES_AUTORISES).toHaveLength(new Set(REPERES_AUTORISES).size); // chaque repère est unique
  });
  it("un repère de la liste est reconnu ; toute autre valeur est ignorée de la même façon (null)", () => {
    expect(repereDepuisParametre("creer-offre-2")).toEqual({ chemin: "creer-offre", etape: 2 });
    for (const v of ["inconnu", "", "x\"]", "<script>", "creer-offre-99", "CREER-OFFRE-1", "__proto__", "constructor", "toString", "creer-offre-1&id=1043", 1043, null, undefined, {}, ["creer-offre-1"], "a".repeat(500)]) {
      expect(repereDepuisParametre(v), String(v)).toBeNull();
    }
  });
  it("l'adresse ne porte ni nom ni identifiant ; le paramètre est retiré et le reste conservé", () => {
    for (const c of Object.values(CHEMINS)) for (const e of c.filter((x) => x.zone !== "champ")) expect(adresseAvecRepere(e.cible, e.repere)).toMatch(/^\/[a-z/-]*(\?[a-z_=-]+&|\?)jules=[a-z]+(-[a-z]+)*-\d+$/);
    expect(sansParametre("/recrutement", "?jules=creer-offre-2", "")).toBe("/recrutement");
    expect(sansParametre("/recrutement", "?onglet=x&jules=creer-offre-2", "#a")).toBe("/recrutement?onglet=x#a");
    expect(sansParametre("/recrutement", "?jules=%3Cscript%3E", "")).toBe("/recrutement");
  });
  it("la valeur n'est jamais insérée dans un sélecteur ni dans du HTML : recherche par comparaison de texte", () => {
    const t = readFileSync("src/components/jules/Accompagnement.tsx", "utf8");
    expect(t).not.toMatch(/querySelector(All)?\(\s*`/);
    expect(t).toContain('a.getAttribute("href") === cible');
    expect(t).toContain("document.getElementById(cible)"); // guide de formulaire : identifiant exact
    expect(t).not.toContain("innerHTML");
  });
  it("tous les libellés sont écrits au tutoiement et sans donnée personnelle", () => {
    for (const c of Object.values(CHEMINS)) for (const e of c) { if (e.zone !== "champ" && e.zone !== "formulaire") expect(e.consigne).toMatch(/Clique|Ouvre|Voilà/); expect(e.consigne).not.toMatch(/\d/); }
    expect(T.bandeau(1, 2, "Clique sur « Recrutement ».")).toBe("Jules : étape 1 sur 2. Clique sur « Recrutement »."); // M-JUL-24
    expect(T.absente).toBe("Je ne trouve pas ce bouton sur cet écran. Tu n'y as peut-être pas accès."); // M-JUL-33
  });
});

describe("« Y aller » replie le tiroir sur tous les formats", () => {
  it("la fonction d'accompagnement ferme le tiroir sans condition de largeur d'écran", () => {
    const t = readFileSync("src/components/jules/ContexteJules.tsx", "utf8");
    const corps = t.slice(t.indexOf("const accompagner = useCallback"), t.indexOf("const arreter"));
    expect(corps).toContain("setOuvert(false)");
    expect(corps).not.toContain("matchMedia");
  });
});

describe("Halo : couleur d'action, étiquette, mouvement réduit, bandeau", () => {
  const css = readFileSync("src/components/jules/accompagnement.module.css", "utf8");
  it("contour de 3 px dans la variable du halo, 3 pulsations de 1 s, jamais seul : étiquette « Ici » et bulle", () => {
    expect(css).toMatch(/\.halo\s*\{[^}]*border:\s*3px solid var\(--jules-halo\)/);
    expect(css).toMatch(/animation:\s*pulse 1s ease-out 3/);
    expect(readFileSync("src/components/jules/Accompagnement.tsx", "utf8")).toContain("{T.ici}");
  });
  it("prefers-reduced-motion : aucune pulsation, contour fixe", () => { expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.halo\s*\{\s*animation:\s*none/); });
  it("aucune couleur écrite en dur", () => { expect(css).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgb\(/); });
  it("la variable --jules-halo existe dans le thème et suit la couleur d'action", () => { expect(readFileSync("src/app/theme.css", "utf8")).toMatch(/--jules-halo:\s*var\(--jules-action\)/); });
  it("tiroir : « Y aller » et « Pas maintenant » seulement quand le serveur a proposé un chemin", () => {
    const sans = rendre(<FournisseurJules config={{ exemples: [] }} ouvertInitial filInitial={[{ id: 1, question: "q", etat: "ok", reponse: { statut: "ok", texte: "t", lignes: [], lien: null } }]}><TiroirJules /></FournisseurJules>);
    expect(sans).not.toContain(T.yAller);
    const avec = rendre(<FournisseurJules config={{ exemples: [] }} ouvertInitial filInitial={[{ id: 1, question: "q", etat: "ok", chemin: "creer-offre", reponse: { statut: "ok", texte: "t", lignes: [], lien: null } }]}><TiroirJules /></FournisseurJules>);
    expect(avec).toContain(T.yAller);
    expect(avec).toContain(T.pasMaintenant);
  });
});

describe("ANO-QA-02 (adapté, D-099) : « Y aller » vers Importer passe par « Collaborateurs », présent dans les deux barres", () => {
  it("étape 1 = entrée « Collaborateurs » (barre latérale ET barre du bas), étape 2 = bouton « Importer » de la page ; plus de repli mobile", async () => {
    const { entreesBas, entreesLaterales } = await import("@/components/coquille/navigation");
    const e1 = etapeDe("importer", 1)!;
    const e2 = etapeDe("importer", 2)!;
    expect(e1).toMatchObject({ cible: "/collaborateurs", zone: "menu" });
    expect(e2).toMatchObject({ cible: "/imports", zone: "page", nom: "Importer" });
    expect(entreesBas("RH_ADMIN", null).map((x) => x.href)).toContain(e1.cible);
    expect(entreesLaterales("RH_ADMIN", null).map((x) => x.href)).toContain(e1.cible);
    expect(entreesLaterales("RH_ADMIN", null).map((x) => x.href)).not.toContain(e2.cible); // plus d'entrée « Imports » dans la barre
    expect(e2.consigne).not.toContain("accès");
    expect(e1.mobile).toBeUndefined();
  });
  it("aucun chemin n'a de repli mobile", () => {
    for (const etapes of Object.values(CHEMINS)) for (const e of etapes) expect(e.mobile, e.repere).toBeUndefined();
  });
});

describe("ANO-QA-03 : un chemin d'un autre rôle ne produit aucun halo ni bandeau", () => {
  it("la liste envoyée à l'interface suit exactement la matrice : rôle × vue", () => {
    for (const qui of TOUS) {
      const p = PERSONNES[qui];
      const attendu = Object.entries({ ...ATTENDU, ...ATTENDU_D099 }).filter(([, quis]) => quis.includes(qui)).map(([c]) => c).sort();
      expect([...cheminsAutorises(p.profil, p.vue)].sort(), qui).toEqual(attendu);
    }
    expect(cheminsAutorises("COLLABORATEUR", "collaborateur")).not.toContain("creer-offre");
  });
  it("le fournisseur ignore un chemin hors de la liste (adresse ou « Y aller ») : pas d'accompagnement, tiroir inchangé", () => {
    const t = readFileSync("src/components/jules/ContexteJules.tsx", "utf8");
    const corps = t.slice(t.indexOf("const accompagner = useCallback"), t.indexOf("const arreter"));
    expect(corps.indexOf("cheminsPermis.split")).toBeGreaterThan(0);
    expect(corps.indexOf("return;")).toBeLessThan(corps.indexOf("setSuite"));
    expect(readFileSync("src/app/(app)/layout.tsx", "utf8")).toContain("chemins: cheminsAutorises(moi.role, vueJules)");
  });
});

describe("Guide de formulaire « Créer une offre » (Jules mène jusqu'au bout)", () => {
  const champs = CHAMPS_CREER_OFFRE; // D-640 : aide par champ, consultée à la demande dans le panneau « Remplis les champs »
  it("chaque étape du guide désigne un élément réel du formulaire, explique et donne des idées", () => {
    const src = readFileSync("src/components/recrutement/FormulaireOffre.tsx", "utf8");
    expect(champs.length).toBe(14);
    for (const e of champs) {
      expect(src, e.cible).toMatch(new RegExp(`id="${e.cible}"`));
      expect(e.explication?.length, e.cible).toBeGreaterThan(20);
      expect(e.idees?.length, e.cible).toBeGreaterThan(0);
      expect(`${e.consigne}${e.explication}${(e.idees ?? []).join("")}`, e.cible).not.toMatch(/\d{6,}|@/); // aucune donnée personnelle
    }
  });
  it("onboarding et statistiques de recrutement : chaque étape de guide désigne un élément réel de la page", () => {
    const pages: [string, string][] = [["onboarding", "src/app/(app)/onboarding/page.tsx"], ["statistiques-recrutement", "src/app/(app)/people-analytics/page.tsx"]];
    for (const [chemin, f] of pages) {
      const src = readFileSync(f, "utf8");
      const gs = CHEMINS[chemin as keyof typeof CHEMINS].filter((e) => e.zone === "champ");
      expect(gs.length, chemin).toBeGreaterThan(0);
      for (const e of gs) { expect(src, e.cible).toContain(e.cible); expect(e.idees?.length, e.cible).toBeGreaterThan(0); }
    }
  });
  it("les étapes sont consécutives et le dernier champ est l'enregistrement", () => {
    CHEMINS["creer-offre"].forEach((e, i) => expect(e.repere).toBe(`creer-offre-${i + 1}`));
    expect(CHEMINS["creer-offre"].at(-1)?.zone).toBe("formulaire");
    expect(readFileSync("src/components/recrutement/FormulaireOffre.tsx", "utf8")).toContain('id="offre-publier"'); // halo « Publie ton offre ! »
    expect(champs.at(-1)?.cible).toBe("offre-enregistrer");
  });
  it("le guide est un lien de la chaîne « Y aller » : arriver par la page saute la navigation", () => {
    const t = readFileSync("src/components/jules/Accompagnement.tsx", "utf8");
    expect(t).toContain('"champ", "formulaire"');
  });
});

describe("Repérage robuste des boutons visés (D-500)", () => {
  it("« Nouvelle offre » est un bouton du routeur : il porte l'attribut dédié data-jules-cible, repéré par comparaison exacte", () => {
    const e2 = etapeDe("creer-offre", 2)!;
    expect(readFileSync("src/components/recrutement/OffresClient.tsx", "utf8")).toContain(`data-jules-cible="${e2.cible}"`);
    const t = readFileSync("src/components/jules/Accompagnement.tsx", "utf8");
    expect(t).toContain('getAttribute("data-jules-cible") === cible');
    expect(t).not.toMatch(/querySelector(All)?\(\s*`/);
  });
  it("chaque cible « page » du guide existe dans le code d'un écran : lien (href) ou attribut data-jules-cible", () => {
    const sources = ["src/components", "src/app"].flatMap((d) => (require("node:child_process").execSync(`grep -rl --include=*.tsx -e 'href' -e 'data-jules-cible' ${d}`).toString() as string).split("\n").filter(Boolean)).map((f) => readFileSync(f, "utf8")).join("\n");
    for (const c of Object.values(CHEMINS)) for (const e of c.filter((x) => x.zone === "page")) {
      const chemin = e.cible.split("?")[0];
      expect(sources, e.repere).toContain(chemin.length > 1 ? chemin : "/");
    }
  });
});

describe("Création d'offre : panneau « Remplis les champs » (D-640)", () => {
  it("une question libre retrouve le bon champ, sans IA ; sinon null", async () => {
    const { champPourQuestion } = await import("@/components/jules/AideOffre");
    expect(champPourQuestion("Que mettre dans la fourchette de salaire ?", 1)).toBe("salaire-min");
    expect(champPourQuestion("C'est quoi le Kanban", 2)).toBe("h-parcours");
    expect(champPourQuestion("compétences ?", 1)).toBe("competences");
    expect(champPourQuestion("blabla zzz", 1)).toBeNull();
    expect(champPourQuestion("", 1)).toBeNull();
  });
});
