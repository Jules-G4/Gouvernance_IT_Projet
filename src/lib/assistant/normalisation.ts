/** Normalisation du texte tapé et extraction de paramètres simples (D-084). Fonctions pures. */
import { normaliser } from "@/lib/recherche";

export const LONGUEUR_MAX = 200;

/**
 * Mots en minuscules sans accents ; « 9-box » devient « 9 », « box ».
 * ANO-CF-05 : l'expression « sans solde » (un type de congé) n'est pas une question de solde : elle est retirée avant la reconnaissance.
 */
export function mots(texte: string): string[] {
  const m = normaliser(texte).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return m.filter((x, i) => !(x === "sans" && m[i + 1] === "solde") && !(x === "solde" && m[i - 1] === "sans"));
}

/** Vrai si un mot commence par le radical (« conge » reconnaît « congés »). Radicaux de 1 à 3 lettres : mot entier exigé. */
export function contientRadical(m: string[], radical: string): boolean {
  return m.some((x) => (radical.length <= 3 ? x === radical : x.startsWith(radical)));
}

export type TypeSolde = "CP" | "RTT" | null;

/** Paramètre simple : le type de solde demandé (CP, RTT). Aucun autre paramètre n'est lu dans le texte. */
export function typeDeSolde(texte: string): TypeSolde {
  const m = mots(texte);
  const cp = contientRadical(m, "cp") || contientRadical(m, "conge");
  const rtt = contientRadical(m, "rtt");
  return cp && !rtt ? "CP" : rtt && !cp ? "RTT" : null;
}

const PREMIERE_PERSONNE = new Set(["me", "mes", "mon", "ma", "moi", "m", "j", "je"]);
const AUTRES = ["collegue", "equipe", "collaborateur", "manager", "salarie", "lui", "elle", "son", "sa", "ses", "leur", "tous", "toute"];

/**
 * Une question « sur moi » doit parler à la première personne et ne désigner personne d'autre :
 * ni prénom ou nom propre (mot en majuscule hors début de phrase), ni numéro à 3 chiffres ou plus, ni « collègue », « équipe »…
 */
export function designeUneAutrePersonne(texte: string): boolean {
  const m = mots(texte);
  if (AUTRES.some((a) => contientRadical(m, a))) return true;
  if (m.some((x) => /^\d{3,}$/.test(x))) return true;
  const bruts = texte.split(/[^\p{L}\p{N}']+/u).filter(Boolean);
  return bruts.slice(1).some((w) => /^\p{Lu}\p{Ll}{2,}/u.test(w));
}

export function estQuestionSurSoi(texte: string): boolean {
  return mots(texte).some((x) => PREMIERE_PERSONNE.has(x)) && !designeUneAutrePersonne(texte);
}
