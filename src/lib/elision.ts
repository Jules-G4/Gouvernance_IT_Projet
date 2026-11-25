/**
 * Élision française devant un nom propre ou une valeur variable. Fonction pure, sans dépendance.
 * « d'» devant une voyelle (a e i o u y, accentuées, œ) ou un h ; « de » devant toute autre lettre.
 */
const DEBUT_VOYELLE_OU_H = /^[aeiouyhàâäéèêëîïôöùûüÿœæAEIOUYHÀÂÄÉÈÊËÎÏÔÖÙÛÜŸŒÆ]/;

/** Vrai si le texte (espaces initiaux ignorés) commence par une voyelle ou un h. */
export function commenceParVoyelleOuH(texte: string | null | undefined): boolean {
  return DEBUT_VOYELLE_OU_H.test((texte ?? "").trimStart());
}

/** « d'Adrien FRANCOIS » / « de Maxime VINCENT ». Chaîne vide : « de » seul, sans planter. */
export function deOuD(nom: string | null | undefined): string {
  const n = (nom ?? "").trimStart();
  return commenceParVoyelleOuH(n) ? `d'${n}` : `de ${n}`.trimEnd();
}

/** « tant que Paul » / « tant qu'Adrien ». */
export function tantQueOuQu(nom: string | null | undefined): string {
  const n = (nom ?? "").trimStart();
  return commenceParVoyelleOuH(n) ? `tant qu'${n}` : `tant que ${n}`.trimEnd();
}
