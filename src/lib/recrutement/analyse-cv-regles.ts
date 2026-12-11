/**
 * D-406, RG-REC-80 à 83 : états de l'analyse d'un CV PDF et libellés affichés (calcul pur, sans serveur).
 * « illisible » (scanné, image, protégé) et « aucune » (texte lu, aucune compétence connue) ne sont jamais confondus ; aucune compétence n'est inventée.
 */
export type StatutAnalyseCv = "lu" | "aucune" | "illisible";
export type EtatAnalyseCv = StatutAnalyseCv | "sans_pdf" | "attente";
export const TEXTE_MIN = 20;

export function statutAnalyse(texte: string, trouvees: string[]): StatutAnalyseCv {
  if (texte.replace(/\s+/g, "").length < TEXTE_MIN) return "illisible";
  return trouvees.length > 0 ? "lu" : "aucune";
}

/** Message sous « Compétences » ; null quand rien à dire (CV lu, ou pas de PDF). */
export function messageAnalyseCv(etat: EtatAnalyseCv | undefined): { texte: string; relancer: boolean } | null {
  switch (etat) {
    case "attente": return { texte: "Analyse du CV pas encore faite : les compétences affichées sont celles déclarées.", relancer: true };
    case "illisible": return { texte: "Extraction impossible : le CV est une image (scan) ou un PDF protégé. Les compétences affichées sont celles déclarées ; lisez le CV à l'écran.", relancer: true };
    case "aucune": return { texte: "CV lu, aucune compétence connue reconnue. Les compétences affichées sont celles déclarées.", relancer: true };
    default: return null;
  }
}
