/**
 * D-343 (Jules, récaps « Beaucoup de demandes sur… », cadrage D-340 section 0 ter). Calcul pur : du compte agrégé par CODE de question
 * (journal sans texte ni nom, seuil de 5 appliqué par la base) au récap lisible par la RH, avec une suggestion d'action.
 */
import { TOUTES_FICHES } from "./catalogue";
import { INTENTIONS } from "./intentions";
import { SUJETS_IDENTITE } from "./identite";

/** Seuil d'anonymat : un code n'est montré qu'à partir de 5 questions (aussi appliqué par jules_recap). */
export const SEUIL_RECAP = 5;
export const MAX_RECAP = 5;
/** Codes techniques ou de politesse : jamais dans le récap. */
const IGNORES = ["LIMITE", "TEXTE_INVALIDE", "FIL_RESTAURE", "PRECISION", "J-ID"];
const SPECIAUX: Record<string, string> = {
  INCONNUE: "Questions que Jules n'a pas comprises",
  SUJET_INTERDIT: "Sujets que Jules ne traite pas (salaire, santé…)",
};

const LIBELLES: ReadonlyMap<string, string> = new Map<string, string>([
  ...INTENTIONS.map((i) => [i.code, i.exemple] as [string, string]),
  ...TOUTES_FICHES.map((f) => [f.code, f.exemple] as [string, string]),
  ...SUJETS_IDENTITE.map((s) => [s.code, s.exemple] as [string, string]),
  ...Object.entries(SPECIAUX),
]);

export const libelleCode = (code: string): string | null =>
  IGNORES.includes(code) || code.startsWith("J-CONV") ? null : LIBELLES.get(code) ?? null;

export interface LigneRecap { code: string; libelle: string; nb: number; suggestion: string }

/** Lignes du récap (5 au plus, seuil 5 revérifié ici) ; une suggestion par ligne pour transformer le volume en documentation ou formation. */
export function composerRecap(comptes: readonly { code: string; nb: number }[]): LigneRecap[] {
  return comptes
    .filter((c) => c.nb >= SEUIL_RECAP)
    .map((c) => ({ c, libelle: libelleCode(c.code) }))
    .filter((x): x is { c: { code: string; nb: number }; libelle: string } => x.libelle !== null)
    .sort((a, b) => b.c.nb - a.c.nb)
    .slice(0, MAX_RECAP)
    .map(({ c, libelle }) => ({
      code: c.code, libelle, nb: c.nb,
      suggestion: c.code === "INCONNUE" ? "Ajouter de nouvelles formulations ou fiches à Jules." : c.code === "SUJET_INTERDIT" ? "Rappeler qui contacter pour ces sujets." : "Sujet fréquent : une fiche pratique ou une courte formation aiderait.",
    }));
}
