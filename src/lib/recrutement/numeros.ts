/**
 * D-640 : numéros lisibles des offres (OFF-AAAA-NNNN) et des candidatures (CAN-AAAA-NNNN). Fonctions PURES.
 * Le numéro est généré et rendu immuable par la base (migration 66) ; ici : lecture d'une saisie, reconnaissance dans un texte, recherche.
 * Le numéro ne contient aucune donnée personnelle (RGPD) : il peut figurer dans les listes, mails, exports et fichiers .ics.
 */
export type TypeNumero = "OFF" | "CAN";

const MOTIF = /\b(OFF|CAN)-(\d{4})-(\d{4,})\b/i;
const MOTIF_GLOBAL = /\b(OFF|CAN)-(\d{4})-(\d{4,})\b/gi;

/** Numéro complet normalisé (majuscules) ou null. */
export function lireNumero(texte: string): { type: TypeNumero; numero: string } | null {
  const m = MOTIF.exec(texte);
  return m ? { type: m[1].toUpperCase() as TypeNumero, numero: `${m[1].toUpperCase()}-${m[2]}-${m[3]}` } : null;
}

/** Tous les numéros trouvés dans un texte (utile à Jules et aux mails). */
export const numerosDuTexte = (texte: string): string[] => [...texte.matchAll(MOTIF_GLOBAL)].map((m) => `${m[1].toUpperCase()}-${m[2]}-${m[3]}`);

/** Vrai si la saisie ressemble à un début de numéro (« OFF- », « can-2026 », « 2026-0001 »). */
export const ressembleANumero = (saisie: string): boolean => /^\s*(?:(?:off|can)-?(?:\d{0,4}-?\d*)?|\d{4}-\d{1,})\s*$/i.test(saisie);

/**
 * Le texte tapé (complet, partiel, avec ou sans préfixe) retrouve-t-il ce numéro ? Insensible à la casse.
 * « off-2026-0001 », « OFF-2026 », « 2026-0001 » et « 0001 » trouvent OFF-2026-0001 ; « 1 » ne trouve rien (trop court, voir mots.ts).
 */
export function numeroCorrespond(numero: string | null | undefined, saisie: string): boolean {
  const s = saisie.trim().toUpperCase();
  if (!numero || s.length === 0) return false;
  const n = numero.toUpperCase();
  if (n.startsWith(s) || n.includes(`-${s}`)) return true;
  const [, , suite] = n.split("-");
  return /^\d{1,}$/.test(s) && suite !== undefined && suite.replace(/^0+/, "") === s.replace(/^0+/, "") && s.replace(/^0+/, "") !== "";
}

/** Libellé court d'affichage : le numéro tel quel, ou null s'il manque (avant migration). */
export const libelleNumero = (numero: string | null | undefined): string | null => (numero ? numero : null);
