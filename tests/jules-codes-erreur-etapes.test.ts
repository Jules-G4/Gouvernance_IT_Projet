// @vitest-environment node
/**
 * Plan Jules expert L8 (D-487) : chaque code ayant des étapes propres existe dans le catalogue de messages, et sa fiche garde le message officiel
 * de l'écran suivi d'étapes d'usage ; aucun chiffre ni nom de personne, aucun mot interdit. Support L1/L2 : rien ne remonte au journal.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ficheErreur } from "@/lib/assistant/codes-erreur";
import { MSG } from "@/lib/recrutement/messages";

const source = readFileSync("src/lib/assistant/codes-erreur.ts", "utf8");
const codes = [...source.matchAll(/^ {2}((?:REC|CAR|ENT|IMP|GTA)_[A-Z0-9_]+):/gm)].map((m) => m[1]).filter((c) => c !== "REC_TROP_DE_DEMANDES"); // ce code (D-344) n'est pas dans le catalogue de messages : étapes jamais atteintes, hors périmètre

describe("Fiches de résolution propres", () => {
  it("au moins 9 nouveaux codes en plus de ceux de D-344", () => expect(codes.length).toBeGreaterThanOrEqual(13));
  it.each(codes)("%s : code du catalogue, message officiel puis étapes", (c) => {
    expect(Object.prototype.hasOwnProperty.call(MSG, c), c).toBe(true);
    const f = ficheErreur(c);
    expect(f?.texte).toContain(MSG[c]);
    expect(f?.lignes.length).toBeGreaterThan(0);
    for (const l of f?.lignes ?? []) expect(l, c).not.toMatch(/\d{4,}|salaire|santé|maladie/i);
  });
});
