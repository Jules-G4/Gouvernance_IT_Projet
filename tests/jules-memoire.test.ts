// @vitest-environment node
/**
 * Mémoire locale limitée de Jules (D-100, D-101) : CT-AST-16 à 25 au niveau du stockage, avec de faux stockages.
 * Règles : seulement des codes et des dates ; 30 jours et 10 entrées au plus, vérifiés à CHAQUE lecture ; le stockage est une donnée non fiable ;
 * autre jeton ou autre vue = tout est purgé ; rien n'est écrit sans question posée.
 */
import { describe, expect, it } from "vitest";
import { avecTextes, depuisEntrees, epurerFil, versEntrees, type Echange } from "@/lib/assistant/fil";
import {
  CLE_FIL, CLE_RECENTES, JOURS_MAX, MAX_RECENTES, catalogueDepuis, ecrireFil, enregistrerRecente, jetonValide, jourIso, lireFil, lireJetonCookie, lireRecentes,
  purger, type ContexteMemoire, type Stock, type Stocks,
} from "@/lib/assistant/memoire";

class FauxStock implements Stock {
  m = new Map<string, string>();
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
}
const nouveau = (): Stocks & { local: FauxStock; session: FauxStock } => ({ local: new FauxStock(), session: new FauxStock() });
const J1 = "11111111-1111-4111-8111-111111111111";
const J2 = "22222222-2222-4222-8222-222222222222";
const CAT = catalogueDepuis([
  { code: "FICHE_09", question: "Comment poser un congé ?" }, { code: "FICHE_11", question: "Comment sont comptés les jours d'absence ?" },
  { code: "CONGES_SOLDE", question: "Combien de jours de congés me reste-t-il ?" }, { code: "AIDE", question: "Que sais-tu faire ?" },
  ...Array.from({ length: 12 }, (_, i) => ({ code: `FICHE_9${String(i).padStart(2, "0")}`, question: `Question ${i}` })),
]);
const ctx = (jeton = J1, vue = "collaborateur"): ContexteMemoire => ({ jeton, vue, catalogue: CAT });
const NOW = Date.UTC(2026, 11, 15, 9, 0, 0);
const jours = (n: number) => NOW - n * 86_400_000;

describe("CT-AST-16 : poste partagé, la purge ne laisse aucune clé du tiroir", () => {
  it("après des questions, la purge vide le fil de l'onglet et les questions récentes", () => {
    const s = nouveau();
    enregistrerRecente(s, ctx(), "FICHE_09", NOW);
    ecrireFil(s, ctx(), [{ c: "FICHE_09", k: false }]);
    expect([...s.local.m.keys(), ...s.session.m.keys()].sort()).toEqual([CLE_FIL, CLE_RECENTES].sort());
    purger(s);
    expect(s.local.m.size + s.session.m.size).toBe(0);
  });
  it("un stockage indisponible (navigation privée) ne casse rien", () => {
    const casse: Stock = { getItem() { throw new Error("bloqué"); }, setItem() { throw new Error("bloqué"); }, removeItem() { throw new Error("bloqué"); } };
    const s = { local: casse, session: casse };
    expect(lireRecentes(s, ctx(), NOW)).toEqual([]);
    expect(enregistrerRecente(s, ctx(), "FICHE_09", NOW)).toBeDefined();
    expect(() => purger(s)).not.toThrow();
    expect(() => purger({ local: null, session: null })).not.toThrow();
  });
});

describe("CT-AST-17 et 18 : autre compte (jeton différent), purge complète avant affichage", () => {
  it("un autre jeton vide les récentes ET le fil, et ne rend rien", () => {
    const s = nouveau();
    enregistrerRecente(s, ctx(J1), "FICHE_09", NOW);
    ecrireFil(s, ctx(J1), [{ c: "FICHE_09", k: false }]);
    expect(lireRecentes(s, ctx(J2), NOW)).toEqual([]);
    expect(s.local.m.size + s.session.m.size).toBe(0);
  });
  it("le même jeton garde ses questions", () => {
    const s = nouveau();
    enregistrerRecente(s, ctx(J1), "FICHE_09", NOW);
    expect(lireRecentes(s, ctx(J1), NOW)).toEqual([{ c: "FICHE_09", d: jourIso(NOW) }]);
  });
  it("le jeton du cookie est lu sans toucher à autre chose ; une valeur mal formée est refusée", () => {
    expect(lireJetonCookie(`a=1; jules_jeton=${J1}; b=2`)).toBe(J1);
    expect(lireJetonCookie("jules_jeton=pas-un-jeton")).toBeNull();
    expect(lireJetonCookie("autre=1")).toBeNull();
    expect(jetonValide(J1)).toBe(true);
    expect(jetonValide("1042")).toBe(false);
    expect(jetonValide(undefined)).toBe(false);
  });
});

describe("CT-AST-19 : changement de vue, aucune question d'une autre vue", () => {
  it("une autre vue purge tout", () => {
    const s = nouveau();
    enregistrerRecente(s, ctx(J1, "rh"), "FICHE_09", NOW);
    ecrireFil(s, ctx(J1, "rh"), [{ c: "FICHE_09", k: true }]);
    expect(lireFil(s, ctx(J1, "collaborateur"))).toEqual([]);
    expect(s.local.m.size + s.session.m.size).toBe(0);
  });
  it("un code qui n'est plus proposé à ce rôle et cette vue est masqué ET supprimé", () => {
    const s = nouveau();
    enregistrerRecente(s, ctx(), "FICHE_09", NOW);
    s.local.setItem(CLE_RECENTES, JSON.stringify({ v: 1, jeton: J1, vue: "collaborateur", items: [{ c: "FICHE_01", d: jourIso(NOW) }, { c: "FICHE_09", d: jourIso(NOW) }] }));
    expect(lireRecentes(s, ctx(), NOW)).toEqual([{ c: "FICHE_09", d: jourIso(NOW) }]);
    expect(s.local.getItem(CLE_RECENTES)).not.toContain("FICHE_01");
  });
});

describe("CT-AST-20 : le stockage est falsifié", () => {
  const ecrire = (s: Stocks & { local: FauxStock }, items: unknown) => s.local.setItem(CLE_RECENTES, JSON.stringify({ v: 1, jeton: J1, vue: "collaborateur", items }));
  it("balise HTML, code inconnu, texte au lieu d'un code, objet, nombre, date invalide : ignorés et effacés", () => {
    const s = nouveau();
    const d = jourIso(NOW);
    ecrire(s, [
      { c: "<img src=x onerror=alert(1)>", d }, { c: "FICHE_INCONNUE", d }, "Combien gagne Paul ?", { c: { x: 1 }, d }, { c: 5, d }, { c: "FICHE_09", d: "2026-13-45" },
      { c: "FICHE_09", d: "<script>" }, null, [], { c: "FICHE_11", d },
    ]);
    expect(lireRecentes(s, ctx(), NOW)).toEqual([{ c: "FICHE_11", d }]);
    const reste = s.local.getItem(CLE_RECENTES)!;
    for (const mauvais of ["<img", "INCONNUE", "Paul", "<script>", "2026-13-45"]) expect(reste).not.toContain(mauvais);
  });
  it("11 entrées ou plus : 10 au plus", () => {
    const s = nouveau();
    const d = jourIso(NOW);
    ecrire(s, [...CAT.keys()].filter((c) => c.startsWith("FICHE_9")).map((c) => ({ c, d })));
    expect(lireRecentes(s, ctx(), NOW).length).toBe(MAX_RECENTES);
    expect(JSON.parse(s.local.getItem(CLE_RECENTES)!).items.length).toBe(MAX_RECENTES);
  });
  it("JSON cassé, valeur qui n'est pas un objet, version inconnue : la clé est effacée, rien n'est rendu", () => {
    for (const brut of ["{pas du json", "42", "null", "[]", JSON.stringify({ v: 2, jeton: J1, vue: "collaborateur", items: [] }), JSON.stringify({ v: 1, jeton: J1, vue: "collaborateur", items: "x" })]) {
      const s = nouveau();
      s.local.setItem(CLE_RECENTES, brut);
      expect(lireRecentes(s, ctx(), NOW)).toEqual([]);
      expect(s.local.getItem(CLE_RECENTES)).toBeNull();
    }
  });
  it("fil falsifié : code inconnu, balise, texte démesuré ; tout texte écrit à la main est ignoré et effacé (ANO-QA-05)", () => {
    const s = nouveau();
    s.session.setItem(CLE_FIL, JSON.stringify({ v: 1, jeton: J1, vue: "collaborateur", items: [
      { c: "<b>x</b>", k: false, t: "a" }, { c: "FICHE_09", k: "oui" }, { c: "CONGES_SOLDE", k: true, t: "Il te reste 12 jours", l: ["Paul"] },
      { c: "FICHE_11", k: false, t: "x".repeat(5000) }, { c: "FICHE_09", k: false, t: "<img src=x onerror=alert(1)>", l: ["a", "b"] },
    ] }));
    const f = lireFil(s, ctx());
    expect(f).toEqual([{ c: "CONGES_SOLDE", k: true }, { c: "FICHE_11", k: false }, { c: "FICHE_09", k: false }]);
    const reste = s.session.getItem(CLE_FIL)!;
    for (const mauvais of ["12 jours", "Paul", "<img", "xxxx", "onerror"]) expect(reste).not.toContain(mauvais);
  });
  it("le fil écrit ne contient que des codes : aucun texte de réponse n'est jamais écrit", () => {
    const s = nouveau();
    ecrireFil(s, ctx(), [{ c: "FICHE_09", k: false, t: "texte", l: ["x"] } as never]);
    expect(JSON.parse(s.session.getItem(CLE_FIL)!).items).toEqual([{ c: "FICHE_09", k: false }]);
  });
});

describe("CT-AST-21 : seulement des codes et des dates", () => {
  it("ce qui est écrit dans les récentes n'a que « c » et « d » ; aucun texte tapé", () => {
    const s = nouveau();
    // la fonction ne reçoit QUE le code : il n'existe aucun chemin pour y mettre le texte tapé
    enregistrerRecente(s, ctx(), "CONGES_SOLDE", NOW);
    const o = JSON.parse(s.local.getItem(CLE_RECENTES)!);
    expect(Object.keys(o).sort()).toEqual(["items", "jeton", "v", "vue"]);
    expect(o.items).toEqual([{ c: "CONGES_SOLDE", d: jourIso(NOW) }]);
  });
  it("un code qui n'est pas dans la liste fermée du serveur n'est pas écrit", () => {
    const s = nouveau();
    enregistrerRecente(s, ctx(), "Combien gagne Paul DURAND ?", NOW);
    enregistrerRecente(s, ctx(), "1042", NOW);
    expect(s.local.getItem(CLE_RECENTES)).toBeNull();
  });
  it("lecture seule : lire ne crée rien (rien n'est écrit tant qu'aucune question n'est posée)", () => {
    const s = nouveau();
    expect(lireRecentes(s, ctx(), NOW)).toEqual([]);
    expect(lireFil(s, ctx())).toEqual([]);
    expect(s.local.m.size + s.session.m.size).toBe(0);
  });
});

describe("CT-AST-22 : une réponse de donnée n'est jamais conservée", () => {
  const donnee: Echange = { id: 1, question: "Combien de jours de congés me reste-t-il ?", etat: "ok", memoire: { code: "CONGES_SOLDE", question: "Combien de jours de congés me reste-t-il ?", donnees: true }, reponse: { statut: "ok", texte: "Il te reste 12 jours de congés payés.", lignes: ["Paul DURAND : 3"], lien: { href: "/absences", libelle: "Voir mes absences" } } };
  it("ni écrite dans l'onglet, ni gardée à la fermeture du tiroir", () => {
    expect(JSON.stringify(versEntrees([donnee]))).not.toContain("12 jours");
    expect(JSON.stringify(versEntrees([donnee]))).not.toContain("DURAND");
    const ferme = epurerFil([donnee]);
    expect(ferme).toHaveLength(1);
    expect(ferme[0].etat).toBe("restaure");
    expect(ferme[0].reponse).toBeUndefined();
  });
  it("relue depuis l'onglet : question de la liste fermée, sans réponse, sans lien", () => {
    const [x] = depuisEntrees([{ c: "CONGES_SOLDE", k: true }], CAT, 1);
    expect(x).toMatchObject({ etat: "restaure", question: "Combien de jours de congés me reste-t-il ?", memoire: { donnees: true } });
    expect(x.reponse).toBeUndefined();
  });
  it("un fil relu n'a ni texte ni lien : le texte est recalculé par le serveur, le lien vient d'une nouvelle réponse (ANO-QA-05)", () => {
    const [x] = depuisEntrees([{ c: "FICHE_09", k: false }], CAT, 1);
    expect(x.reponse).toBeUndefined();
    const [y] = avecTextes([x], [{ code: "FICHE_09", texte: "Voici les étapes", lignes: ["1. Ouvre"] }]);
    expect(y.reponse).toEqual({ statut: "ok", texte: "Voici les étapes", lignes: ["1. Ouvre"], lien: null });
    // une réponse de donnée ne reçoit jamais de texte, même si le serveur en envoyait un
    const [d] = avecTextes(depuisEntrees([{ c: "CONGES_SOLDE", k: true }], CAT, 5), [{ code: "CONGES_SOLDE", texte: "12 jours", lignes: [] }]);
    expect(d.reponse).toBeUndefined();
  });
});

describe("CT-AST-23 : question sensible (maladie, salaire, candidature, entretien, performance, 9-box)", () => {
  it("une réponse non mémorisable (sans « memoire » du serveur) n'est ni écrite ni gardée à la fermeture", () => {
    const sensible: Echange = { id: 1, question: "Comment avancer un candidat ?", etat: "ok", reponse: { statut: "ok", texte: "Ouvre Recrutement", lignes: [], lien: null } };
    expect(versEntrees([sensible])).toEqual([]);
    expect(epurerFil([sensible])).toEqual([]);
  });
  it("neutre, erreur, limite, session et attente disparaissent aussi", () => {
    for (const etat of ["neutre", "erreur", "limite", "session", "attente"] as const) expect(epurerFil([{ id: 1, question: "q", etat }])).toEqual([]);
  });
  it("une réponse mémorisable de fiche reste", () => {
    const e: Echange = { id: 1, question: "Comment poser un congé ?", etat: "ok", memoire: { code: "FICHE_09", question: "Comment poser un congé ?", donnees: false }, reponse: { statut: "ok", texte: "t", lignes: [], lien: null } };
    expect(epurerFil([e])).toHaveLength(1);
    expect(versEntrees([e])).toEqual([{ c: "FICHE_09", k: false }]);
  });
});

describe("CT-AST-24 : 30 jours et 10 entrées au plus, vérifiés à chaque lecture", () => {
  const ecrire = (s: Stocks & { local: FauxStock }, items: { c: string; d: string }[]) => s.local.setItem(CLE_RECENTES, JSON.stringify({ v: 1, jeton: J1, vue: "collaborateur", items }));
  it("30 jours : gardée ; 31 jours : supprimée", () => {
    expect(JOURS_MAX).toBe(30);
    const s = nouveau();
    ecrire(s, [{ c: "FICHE_09", d: jourIso(jours(30)) }, { c: "FICHE_11", d: jourIso(jours(31)) }]);
    expect(lireRecentes(s, ctx(), NOW)).toEqual([{ c: "FICHE_09", d: jourIso(jours(30)) }]);
    expect(s.local.getItem(CLE_RECENTES)).not.toContain("FICHE_11");
  });
  it("une date dans le futur (falsifiée) est supprimée", () => {
    const s = nouveau();
    ecrire(s, [{ c: "FICHE_09", d: jourIso(NOW + 5 * 86_400_000) }]);
    expect(lireRecentes(s, ctx(), NOW)).toEqual([]);
  });
  it("une 11e question : 10 entrées au plus, la plus ancienne part ; une question reposée remonte sans doublon", () => {
    const s = nouveau();
    const codes = [...CAT.keys()].filter((c) => c.startsWith("FICHE_9"));
    codes.forEach((c, i) => enregistrerRecente(s, ctx(), c, jours(12 - i)));
    const l = lireRecentes(s, ctx(), NOW);
    expect(l).toHaveLength(MAX_RECENTES);
    expect(l.map((x) => x.c)).not.toContain(codes[0]);
    expect(l.map((x) => x.c)).not.toContain(codes[1]);
    enregistrerRecente(s, ctx(), codes[5], NOW);
    const m = lireRecentes(s, ctx(), NOW);
    expect(m[0].c).toBe(codes[5]);
    expect(new Set(m.map((x) => x.c)).size).toBe(m.length);
  });
});

describe("CT-AST-25 : « Tout effacer »", () => {
  it("vide le fil, les récentes et le jeton partout", () => {
    const s = nouveau();
    enregistrerRecente(s, ctx(), "FICHE_09", NOW);
    ecrireFil(s, ctx(), [{ c: "FICHE_09", k: true }]);
    purger(s);
    expect(lireRecentes(s, ctx(), NOW)).toEqual([]);
    expect(lireFil(s, ctx())).toEqual([]);
    expect(s.local.m.size + s.session.m.size).toBe(0);
  });
});
