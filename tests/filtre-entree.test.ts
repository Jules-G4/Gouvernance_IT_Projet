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
