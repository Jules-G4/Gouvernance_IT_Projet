/**
 * Recherche dans les listes (D-052 point 1).
 * Règle : chaque mot tapé doit correspondre au DÉBUT d'un mot d'un des champs interrogés
 * (nom, prénom, poste, e-mail, identifiant), sans tenir compte des majuscules ni des accents.
 * Exemple : « 1 » trouve 1002 et 1094 mais pas 2011 ; « dup » trouve Dupont, pas Mondupuis.
 * Fonction pure (aucun accès réseau ni base), testée dans tests/recherche.test.ts.
 */

export type ChampRecherche = string | number | null | undefined;

/** Minuscules, sans accents. « Éléonore » devient « eleonore ». */
export function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function estAlphanumerique(c: string | undefined): boolean {
  return c !== undefined && /[\p{L}\p{N}]/u.test(c);
}

/** Vrai si `mot` apparaît dans `champ` au début d'un mot (début du champ ou après un séparateur : espace, tiret, point, @…). */
function commenceUnMot(champ: string, mot: string): boolean {
  let i = champ.indexOf(mot);
  while (i !== -1) {
    if (i === 0 || !estAlphanumerique(champ[i - 1])) return true;
    i = champ.indexOf(mot, i + 1);
  }
  return false;
}

/**
 * Vrai si la ligne correspond à la recherche. Une recherche vide correspond à tout.
 * Plusieurs mots tapés : tous doivent être trouvés (dans un même champ ou dans des champs différents).
 */
export function correspondRecherche(champs: readonly ChampRecherche[], recherche: string): boolean {
  const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
  if (mots.length === 0) return true;
  const normalises = champs.filter((c) => c !== null && c !== undefined && c !== "").map((c) => normaliser(String(c)));
  return mots.every((mot) => normalises.some((champ) => commenceUnMot(champ, mot)));
}
