// D-354 : ce qu'il reste à compléter avant de terminer une grille d'entretien (calcul pur ; le serveur revérifie, RG-REC-123).
export interface CritereVerifie { libelle: string; type?: "question" | "competence" | undefined; appreciation: string }

/** Liste lisible, vide quand la grille peut être terminée. Les questions de préparation n'ont pas d'appréciation. */
export function manquantsGrille(criteres: CritereVerifie[], avis: string): string[] {
  const m: string[] = [];
  if (criteres.length === 0) m.push("au moins un critère à apprécier");
  for (const c of criteres) if (c.type !== "question" && !c.appreciation) m.push(`une appréciation pour « ${c.libelle} »`);
  if (avis !== "oui" && avis !== "non") m.push("ton avis sur le candidat (Oui ou Non)");
  return m;
}
