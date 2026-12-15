/**
 * D-185 : compétences repérées dans le texte d'un CV. Méthode explicable : une compétence est « repérée » quand son libellé (référentiel du projet
 * ou compétences de l'offre) apparaît dans le texte, mot entier, sans casse ni accents. Rien n'est deviné, rien n'est inféré (aucune donnée de santé,
 * d'âge, d'origine : seuls des libellés de compétences professionnelles de la liste sont cherchés).
 */
import { REFERENTIEL_COMPETENCES } from "@/lib/recrutement/referentiel-competences";
import { normaliser } from "@/lib/recherche";

export const MAX_COMPETENCES_CV = 40;

/**
 * J07 (recette du 15/12/2026) : outils et acronymes usuels des CV qui ne sont pas dans le référentiel des offres (SQL, Power BI, DSN…).
 * Cherchés dans le CV seulement ; le référentiel de saisie des offres (D-157) reste inchangé. Libellés professionnels uniquement.
 */
export const OUTILS_USUELS_CV: readonly string[] = [
  "SQL", "Power BI", "Tableau", "VBA", "Word", "Outlook", "Teams", "SharePoint", "Git", "JavaScript", "TypeScript", "HTML", "CSS",
  "DSN", "Talend", "Looker", "Jira", "Notion", "Slack", "Google Sheets", "ATS", "KPI", "Reporting", "Data visualisation",
];

const nettoyer = (t: string) => normaliser(t).replace(/[^\p{L}\p{N}+#]+/gu, " ").replace(/\s+/g, " ").trim();

/** `supplementaires` : libellés à chercher en plus du référentiel (compétences de l'offre). Retourne les libellés d'origine, sans doublon. */
export function detecterCompetences(texteCv: string, supplementaires: readonly string[] = []): string[] {
  const corps = ` ${nettoyer(texteCv)} `;
  if (corps.trim() === "") return [];
  const vus = new Set<string>();
  const res: string[] = [];
  for (const libelle of [...supplementaires, ...REFERENTIEL_COMPETENCES, ...OUTILS_USUELS_CV]) {
    const propre = libelle.trim();
    const cle = nettoyer(propre);
    if (cle.length < 2 || vus.has(cle)) continue;
    vus.add(cle);
    if (corps.includes(` ${cle} `) || (cle.endsWith("s") === false && corps.includes(` ${cle}s `))) res.push(propre);
    if (res.length >= MAX_COMPETENCES_CV) break;
  }
  return res;
}
