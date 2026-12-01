/**
 * D-179 (levée de RG-REC-27 pour la correspondance, validée par Elsa PAYAN) : pourcentage de correspondance entre les compétences DÉCLARÉES
 * du candidat et les compétences de l'OFFRE. Fonction pure, explicable : « couvertes sur demandées », rien d'autre.
 * Garde-fous : aucune autre donnée (identité, âge, source, école, message) n'entre dans le calcul ; aucune décision, aucun refus, aucun tri
 * automatique ; non calculable (null) quand l'offre ou le candidat n'a aucune compétence (jamais « 0 % » par défaut).
 */
import { normaliser } from "@/lib/recherche";

export interface Correspondance {
  /** Entier de 0 à 100, ou null si non calculable. */
  pourcentage: number | null;
  couvertes: string[];
  manquantes: string[];
  /** Compétences du candidat que l'offre ne demande pas (information, sans effet sur le pourcentage). */
  enPlus: string[];
  demandees: number;
}

const lire = (l: string[]) => {
  const m = new Map<string, string>();
  for (const x of l.flatMap((e) => e.split("|"))) { const propre = x.trim().replace(/\s+/g, " "); const k = normaliser(propre); if (k && !m.has(k)) m.set(k, propre); }
  return m;
};

export function correspondance(competencesOffre: string[], competencesCandidat: string[]): Correspondance {
  const o = lire(competencesOffre);
  const c = lire(competencesCandidat);
  const couvertes = [...o].filter(([k]) => c.has(k)).map(([, v]) => v);
  const manquantes = [...o].filter(([k]) => !c.has(k)).map(([, v]) => v);
  const enPlus = [...c].filter(([k]) => !o.has(k)).map(([, v]) => v);
  const calculable = o.size > 0 && c.size > 0;
  return { pourcentage: calculable ? Math.round((couvertes.length / o.size) * 100) : null, couvertes, manquantes, enPlus, demandees: o.size };
}
