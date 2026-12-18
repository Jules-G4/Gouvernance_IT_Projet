/**
 * Départs critiques et compétences critiques (RG-ENT-84, RG-ENT-85, D-671) : calculs PURS, sans lecture de données ni Next.js.
 * Ce sont des SIGNAUX tirés de données déjà collectées (fin de contrat, souhaits déclarés, poste clé, case 9-box), jamais une prédiction ni une décision
 * automatique (art. 22 RGPD). Critères fixes, sans pondération. Le service applique les droits : nominatif RH seule, compteurs pour le manager.
 */
import { normaliser } from "@/lib/recherche";

export type Niveau = "faible" | "moyen" | "eleve";
export const SEUIL_AGREGAT = 5;      // PT-07 : sous 5 personnes, « effectif trop petit »
export const MAX_PORTEURS_CRITIQUE = 2;
const SOUHAITS_DEPART = new Set(["changer_metier", "mobilite_geographique"]);

export interface EntreeDepart {
  id: number; finContrat: string | null; souhaitType: string | null; souhaitHorizon: string | null;
  posteCle: boolean; perfForte: boolean; potentielFort: boolean;
}

const ajouterMois = (jour: string, mois: number): string => {
  const d = new Date(`${jour}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + mois);
  return d.toISOString().slice(0, 10);
};

/** Élevé : fin de contrat dans les 12 mois, ou souhait « changer de métier » / « mobilité géographique » à moins d'1 an. Moyen : même souhait à 1 à 2 ans. */
export function risqueDepart(e: Pick<EntreeDepart, "finContrat" | "souhaitType" | "souhaitHorizon">, jour: string): Niveau {
  if (e.finContrat && e.finContrat >= jour && e.finContrat <= ajouterMois(jour, 12)) return "eleve";
  if (e.souhaitType && SOUHAITS_DEPART.has(e.souhaitType)) {
    if (e.souhaitHorizon === "moins_1_an") return "eleve";
    if (e.souhaitHorizon === "1_2_ans") return "moyen";
  }
  return "faible";
}

/** Élevé : titulaire d'un poste clé. Moyen : performance forte ou potentiel fort. Sinon faible. */
export const impactPerte = (e: Pick<EntreeDepart, "posteCle" | "perfForte" | "potentielFort">): Niveau => e.posteCle ? "eleve" : e.perfForte || e.potentielFort ? "moyen" : "faible";

export const NIVEAUX: Niveau[] = ["faible", "moyen", "eleve"];

/** matrice[impact][risque] = identifiants ; la case « critique » est risque élevé × impact élevé. */
export function matriceDeparts(entrees: EntreeDepart[], jour: string): { cases: Record<Niveau, Record<Niveau, number[]>>; critiques: { id: number; signal: string }[] } {
  const cases = Object.fromEntries(NIVEAUX.map((i) => [i, Object.fromEntries(NIVEAUX.map((r) => [r, [] as number[]]))])) as Record<Niveau, Record<Niveau, number[]>>;
  const critiques: { id: number; signal: string }[] = [];
  for (const e of entrees) {
    const r = risqueDepart(e, jour); const i = impactPerte(e);
    cases[i][r].push(e.id);
    if (r === "eleve" && i === "eleve") {
      critiques.push({ id: e.id, signal: e.finContrat && e.finContrat >= jour && e.finContrat <= ajouterMois(jour, 12) ? "Fin de contrat dans moins de 12 mois" : e.souhaitType === "mobilite_geographique" ? "Souhait de mobilité géographique dans moins d'1 an" : "Souhait de changer de métier dans moins d'1 an" });
    }
  }
  return { cases, critiques };
}

/** Compteur visible par un manager : un effectif de 1 à 4 est masqué (PT-07) ; 0 reste 0 (aucune personne à deviner). */
export const compteurMasque = (n: number): number | "masque" => n > 0 && n < SEUIL_AGREGAT ? "masque" : n;

export interface CompetenceCritique { competence: string; porteurs: number; postesCles: number; ids: number[] }

/**
 * Compétence critique = requise par au moins un poste clé ET portée par 2 personnes actives au plus (RG-ENT-85).
 * `postes` : compétences requises par poste clé ; `fiches` : compétences listées sur la fiche de chaque personne active. Rapprochement sans casse ni accents.
 */
export function competencesCritiques(postes: readonly (readonly string[])[], fiches: ReadonlyMap<number, readonly string[]>): CompetenceCritique[] {
  const nom = new Map<string, string>();
  const postesPar = new Map<string, number>();
  for (const comp of postes) {
    const vus = new Set<string>();
    for (const c of comp) { const k = normaliser(c.trim()); if (!k || vus.has(k)) continue; vus.add(k); if (!nom.has(k)) nom.set(k, c.trim()); postesPar.set(k, (postesPar.get(k) ?? 0) + 1); }
  }
  const porteurs = new Map<string, number[]>();
  for (const [id, comp] of fiches) for (const c of new Set(comp.map((x) => normaliser(x.trim())))) if (postesPar.has(c)) porteurs.set(c, [...(porteurs.get(c) ?? []), id]);
  return [...postesPar.entries()].map(([k, n]) => ({ competence: nom.get(k)!, porteurs: porteurs.get(k)?.length ?? 0, postesCles: n, ids: porteurs.get(k) ?? [] }))
    .filter((c) => c.porteurs <= MAX_PORTEURS_CRITIQUE)
    .sort((a, b) => a.porteurs - b.porteurs || b.postesCles - a.postesCles || a.competence.localeCompare(b.competence, "fr"));
}
