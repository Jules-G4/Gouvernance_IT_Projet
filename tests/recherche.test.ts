import { describe, expect, it } from "vitest";
import { correspondRecherche, normaliser } from "@/lib/recherche";

// D-052 point 1 : recherche sur le DÉBUT des mots, insensible à la casse et aux accents.
describe("Recherche des listes (D-052)", () => {
  const fiche = [1002, "DUPONT", "Éléonore", "Chargée de recrutement", "eleonore.dupont@exemple.fr"];

  it("une recherche vide correspond à tout", () => {
    expect(correspondRecherche(fiche, "")).toBe(true);
    expect(correspondRecherche(fiche, "   ")).toBe(true);
  });

  it("« 1 » trouve ce qui commence par 1, pas ce qui contient seulement un 1", () => {
    expect(correspondRecherche([1002], "1")).toBe(true);
    expect(correspondRecherche([1094], "1")).toBe(true);
    expect(correspondRecherche([2011], "1")).toBe(false);
    expect(correspondRecherche([1002], "10")).toBe(true);
    expect(correspondRecherche([1002], "002")).toBe(false);
  });

  it("insensible à la casse et aux accents (dans les deux sens)", () => {
    expect(correspondRecherche(fiche, "eleo")).toBe(true);
    expect(correspondRecherche(fiche, "ÉLÉO")).toBe(true);
    expect(correspondRecherche(["Eleonore"], "éléonore")).toBe(true);
    expect(correspondRecherche(fiche, "dupont")).toBe(true);
  });

  it("début de mot seulement : pas de correspondance au milieu d'un mot", () => {
    expect(correspondRecherche(["MONDUPUIS"], "dup")).toBe(false);
    expect(correspondRecherche(["Chargée de recrutement"], "recru")).toBe(true);
    expect(correspondRecherche(["Chargée de recrutement"], "rutement")).toBe(false);
  });

  it("e-mail : début du mot après un point, un arobase ou un tiret", () => {
    expect(correspondRecherche(fiche, "dupont@")).toBe(true);
    expect(correspondRecherche(fiche, "eleonore.dup")).toBe(true);
    expect(correspondRecherche(["jean-marc.l@exemple.fr"], "marc")).toBe(true);
    expect(correspondRecherche(fiche, "exemple")).toBe(true);
  });

  it("plusieurs mots : tous doivent être trouvés, dans n'importe quel champ", () => {
    expect(correspondRecherche(fiche, "dupont eleo")).toBe(true);
    expect(correspondRecherche(fiche, "dupont martin")).toBe(false);
    expect(correspondRecherche(fiche, "1002 charg")).toBe(true);
  });

  it("champs vides ou absents ignorés ; aucun champ ne correspond à une recherche non vide", () => {
    expect(correspondRecherche([null, undefined, ""], "a")).toBe(false);
    expect(correspondRecherche([null, "Martin"], "mar")).toBe(true);
  });

  it("le numéro de ligne n'est plus un critère : il suffit de ne pas le passer", () => {
    expect(correspondRecherche([1005], "12")).toBe(false);
  });

  it("normaliser retire les accents et met en minuscules", () => {
    expect(normaliser("Éléonore Çelik")).toBe("eleonore celik");
  });
});
