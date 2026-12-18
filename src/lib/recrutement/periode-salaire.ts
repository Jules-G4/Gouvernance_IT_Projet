/**
 * D-560 : périodicité de la fourchette de salaire saisie dans le formulaire d'offre. Le stockage reste en BRUT MENSUEL (D-420, RG-REC-151) : un montant saisi
 * « annuel » est converti en mensuel (÷ 12, arrondi au centime) avant l'envoi ; au passage mensuel/annuel, les champs sont convertis pour rester cohérents.
 * Fonctions pures, sans règle métier nouvelle.
 */
export type PeriodeSalaire = "mensuel" | "annuel";

const lire = (t: string): number | null => {
  const n = Number(t.trim().replace(/\s/g, "").replace(",", "."));
  return t.trim() !== "" && Number.isFinite(n) ? n : null;
};
const ecrire = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");

/** Texte saisi (dans la période choisie) → texte en brut mensuel pour le serveur ; un texte illisible est renvoyé tel quel (le serveur le refuse). */
export function versMensuel(texte: string, periode: PeriodeSalaire): string {
  if (periode === "mensuel") return texte;
  const n = lire(texte);
  return n === null ? texte : ecrire(n / 12);
}

/** Changement de période : convertit le texte affiché (annuel = mensuel × 12). Un champ vide ou illisible reste inchangé. */
export function changerPeriode(texte: string, de: PeriodeSalaire, vers: PeriodeSalaire): string {
  if (de === vers) return texte;
  const n = lire(texte);
  if (n === null) return texte;
  return ecrire(vers === "annuel" ? n * 12 : n / 12);
}
