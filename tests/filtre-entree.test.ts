// ANO-FIL-01 (RG-FIL-16 point 8) : « handicap » puis Entrée en moins de 300 ms ne crée AUCUNE pastille et ne bloque pas la recherche suivante
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decisionEntree, verdictAccepte } from "@/lib/recrutement/filtre-entree";

const base = { lectureOk: true, messageAffiche: false, erreurServeur: false, motsSaisis: 1, demandeCourante: "B", derniereEnvoyee: "A", chargement: false };

describe("Entrée : pastille seulement après le verdict du serveur", () => {
  it("texte tapé, rien encore envoyé (moins de 300 ms) : envoyer tout de suite et ATTENDRE, jamais de pastille immédiate", () => {
    expect(decisionEntree(base)).toBe("envoyer_et_attendre");
  });
  it("envoyé, réponse pas revenue : attendre", () => {
    expect(decisionEntree({ ...base, derniereEnvoyee: "B", chargement: true })).toBe("attendre");
  });
  it("verdict déjà connu et accepté : pastille", () => {
    expect(decisionEntree({ ...base, derniereEnvoyee: "B" })).toBe("valider");
  });
  it("message affiché (mot sensible), erreur, saisie invalide ou champ vide : rien", () => {
    for (const x of [{ messageAffiche: true }, { erreurServeur: true }, { lectureOk: false }, { motsSaisis: 0 }]) expect(decisionEntree({ ...base, derniereEnvoyee: "B", ...x })).toBe("ignorer");
  });
  it("verdict : refus (message) ou texte modifié entre-temps = aucune pastille ; accepté et inchangé = pastille", () => {
    const v = { messageAffiche: false, erreurServeur: false, texteAttendu: "paie", texteCourant: "paie" };
    expect(verdictAccepte(v)).toBe(true);
    expect(verdictAccepte({ ...v, messageAffiche: true, texteAttendu: "handicap", texteCourant: "handicap" })).toBe(false);
    expect(verdictAccepte({ ...v, erreurServeur: true })).toBe(false);
    expect(verdictAccepte({ ...v, texteCourant: "paies" })).toBe(false);
  });
  it("le composant n'ajoute plus de mot directement : seule la création de pastilles après verdict touche la mémoire de session", () => {
    const src = readFileSync("src/components/recrutement/FiltresRecherche.tsx", "utf8");
    expect(src).toContain("decisionEntree(");
    expect(src).toContain("verdictAccepte(");
    expect(src.match(/mots: \[\.\.\.e\.mots, \.\.\.ajout\]/g)).toHaveLength(1);
  });
});

describe("ANO-FIL-04 : « / » met le focus dans la barre de filtres de la page de recrutement", () => {
  const raccourci = readFileSync("src/components/coquille/RaccourciRecherche.tsx", "utf8");
  it("la barre de filtres est repérée (data-filtres) et reçoit le focus avant tout renvoi à l'accueil", () => {
    expect(readFileSync("src/components/recrutement/FiltresRecherche.tsx", "utf8")).toContain("data-filtres");
    expect(raccourci).toContain("SELECTEUR_BARRE_FILTRES");
    expect(raccourci.indexOf("barre.focus()")).toBeLessThan(raccourci.indexOf("routeur.push"));
  });
  it("le raccourci reste inactif dans un champ de saisie (aucune capture de la frappe d'un mot)", async () => {
    const { estRaccourciRecherche } = await import("@/lib/raccourci-recherche");
    const touche = { key: "/", ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, defaultPrevented: false, isComposing: false, repeat: false };
    expect(estRaccourciRecherche(touche, { tagName: "INPUT" })).toBe(false);
    expect(estRaccourciRecherche(touche, { tagName: "BODY" })).toBe(true);
  });
});
