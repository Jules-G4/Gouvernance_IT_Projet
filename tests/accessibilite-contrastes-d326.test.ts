// D-326 (idée 27) : passe accessibilité AA outillée : contrastes des jetons de couleur (WCAG 1.4.3 : 4,5:1 pour le texte ; 1.4.11 : 3:1 pour les contours et composants)
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.join(process.cwd(), "src/app/theme.css"), "utf8");
const jeton = (nom: string): string => {
  const m = new RegExp(`--jules-${nom}:\\s*(#[0-9A-Fa-f]{6})`).exec(css);
  if (!m) throw new Error(`jeton introuvable : ${nom}`);
  return m[1];
};
const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
const contraste = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const TEXTE: [string, string][] = [
  ["brun", "papier"], ["brun", "blanc"], ["brun", "surface-2"], ["brun", "jaune-chaud"],
  ["texte-2", "blanc"], ["texte-2", "papier"], ["texte-2", "surface-2"], ["texte-2", "surface-entete"],
  ["blanc", "terracotta"], ["blanc", "terracotta-survol"], ["blanc", "action"], ["blanc", "action-survol"], ["blanc", "action-fonce"], ["blanc", "danger"], ["blanc", "danger-survol"],
  ["terracotta-fonce", "poudre"], ["action", "blanc"], ["action", "papier"],
  ["succes-texte", "succes-fond"], ["attention-texte", "attention-fond"], ["erreur-texte", "erreur-fond"], ["info-texte", "info-fond"],
  ["information-texte", "information-fond"], ["inactif-texte", "inactif-fond"], ["action-doux-texte", "action-doux"],
];
const COMPOSANTS: [string, string][] = [["bordure-champ", "blanc"]];

describe("D-326 contrastes AA des jetons", () => {
  for (const [t, f] of TEXTE) it(`texte ${t} sur ${f} : 4,5:1 au moins`, () => expect(contraste(jeton(t), jeton(f))).toBeGreaterThanOrEqual(4.5));
  for (const [c, f] of COMPOSANTS) it(`contour ${c} sur ${f} : 3:1 au moins (WCAG 1.4.11)`, () => expect(contraste(jeton(c), jeton(f))).toBeGreaterThanOrEqual(3));
  it("le texte décoratif n'est jamais utilisé comme texte : jeton texte-deco réservé (contraste volontairement faible)", () => {
    expect(contraste(jeton("texte-deco"), jeton("blanc"))).toBeLessThan(4.5);
  });
});
