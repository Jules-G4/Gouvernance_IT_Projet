/**
 * D-420 (RG-REC-151, RG-REC-152) : fourchette de salaire d'une offre (min / max brut mensuel, interne) et « Négociation de salaire »,
 * critère fixe des grilles d'entretien dont la note pré-remplit le salaire à l'intégration. Calcul pur, aucune règle de décision :
 * le salaire repris est une suggestion, modifiable et recontrôlée (SMIC) à la création du collaborateur.
 */
export const CRITERE_NEGOCIATION = "Négociation de salaire";

/** Texte saisi → montant (2 décimales) ; "" = vide ; "invalide" sinon (même format que le coût de diffusion). */
export function lireMontant(brut: unknown): number | null | "invalide" {
  if (brut === null || brut === undefined) return null;
  if (typeof brut !== "string") return "invalide";
  const t = brut.replace(/\s| |€/g, "").replace(",", ".");
  if (t === "") return null;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(t)) return "invalide";
  const n = Number(t);
  return n > 1000000 ? "invalide" : n;
}

/** RG-REC-151 : min et max facultatifs ; si les deux sont donnés, min ≤ max. */
export function validerFourchette(min: unknown, max: unknown): { ok: true; min: number | null; max: number | null } | { ok: false; champ: "min" | "max" | "ordre" } {
  const a = lireMontant(min);
  const b = lireMontant(max);
  if (a === "invalide") return { ok: false, champ: "min" };
  if (b === "invalide") return { ok: false, champ: "max" };
  if (a !== null && b !== null && a > b) return { ok: false, champ: "ordre" };
  return { ok: true, min: a, max: b };
}

/** Phrase d'affichage : « 3 000 à 3 500 € brut mensuel », « à partir de 3 000 € », « jusqu'à 3 500 € ». */
export function libelleFourchette(min: number | null, max: number | null): string | null {
  const f = (n: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n).replace(/ | /g, " ");
  if (min !== null && max !== null) return `${f(min)} à ${f(max)} € brut mensuel`;
  if (min !== null) return `à partir de ${f(min)} € brut mensuel`;
  if (max !== null) return `jusqu'à ${f(max)} € brut mensuel`;
  return null;
}

/**
 * RG-REC-152 : salaire suggéré à l'intégration = premier montant lu dans la note du critère « Négociation de salaire »
 * de la grille terminée la plus récente (grilles données de la plus récente à la plus ancienne). Retourne "3200" ou "3200,5" ; null si rien d'exploitable.
 */
export function salaireDepuisGrilles(grilles: { criteres: { libelle?: unknown; note?: unknown }[] }[]): string | null {
  for (const g of grilles) {
    for (const c of g.criteres) {
      if (c.libelle !== CRITERE_NEGOCIATION || typeof c.note !== "string") continue;
      const m = c.note.replace(/ | /g, " ").match(/(\d{1,3}(?: \d{3})+|\d+)(?:[.,](\d{1,2}))?/);
      if (!m) continue;
      const entier = m[1].replace(/ /g, "");
      const n = Number(`${entier}${m[2] ? `.${m[2]}` : ""}`);
      if (n > 0 && n <= 1000000) return `${entier}${m[2] ? `,${m[2]}` : ""}`;
    }
  }
  return null;
}
