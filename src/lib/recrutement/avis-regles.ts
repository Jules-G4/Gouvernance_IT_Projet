/**
 * Synthèse des avis d'entretien sur la fiche candidat (RG-REC-118, D-280) : calcul PUR à partir des grilles déjà lues par le serveur.
 * D-289 : compte aussi les avis Oui / Non des évaluateurs.
 * Compte les appréciations des grilles TERMINÉES (jamais une note globale ni un classement : la décision reste humaine).
 */
import { estAvis, type AvisEvaluateur } from "./kit-entretien";

export type Appreciation = "a_approfondir" | "satisfaisant" | "tres_satisfaisant";
export interface GrilleBrute { entretienId: string; debut: string; terminee: boolean; criteres: { appreciation?: string }[]; synthese: string | null; /** D-289 : avis Oui / Non de l'évaluateur. */ recommandation?: string | null }
export interface AvisEntretien { entretienId: string; debut: string; comptes: Record<Appreciation, number>; synthese: string | null; recommandation: AvisEvaluateur | null }
export interface SyntheseAvis { grillesTerminees: number; grillesEnCours: number; comptes: Record<Appreciation, number>; /** D-289 : nombre d'avis Oui et Non (grilles terminées) ; jamais agrégés en décision. */ recommandations: Record<AvisEvaluateur, number>; avis: AvisEntretien[] }

const vide = (): Record<Appreciation, number> => ({ tres_satisfaisant: 0, satisfaisant: 0, a_approfondir: 0 });
const estAppreciation = (v: unknown): v is Appreciation => v === "a_approfondir" || v === "satisfaisant" || v === "tres_satisfaisant";
/** RG-REC-118 point 3 : extrait de la synthèse (200 caractères, coupé au dernier espace). */
export function extrait(t: string | null, max = 200): string | null {
  const s = (t ?? "").trim();
  if (!s) return null;
  if (s.length <= max) return s;
  const c = s.slice(0, max);
  return `${c.slice(0, Math.max(c.lastIndexOf(" "), max - 20)).trimEnd()}…`;
}

/** null quand aucune grille n'existe (le bloc ne s'affiche pas). */
export function syntheseAvis(grilles: readonly GrilleBrute[]): SyntheseAvis | null {
  if (grilles.length === 0) return null;
  const comptes = vide();
  const avis: AvisEntretien[] = [];
  const recommandations: Record<AvisEvaluateur, number> = { oui: 0, non: 0 };
  for (const g of [...grilles].sort((a, b) => a.debut.localeCompare(b.debut))) {
    if (!g.terminee) continue;
    const c = vide();
    for (const x of g.criteres) if (estAppreciation(x.appreciation)) { c[x.appreciation] += 1; comptes[x.appreciation] += 1; }
    const r = estAvis(g.recommandation) ? g.recommandation : null;
    if (r) recommandations[r] += 1;
    avis.push({ entretienId: g.entretienId, debut: g.debut, comptes: c, synthese: extrait(g.synthese), recommandation: r });
  }
  return { grillesTerminees: avis.length, grillesEnCours: grilles.length - avis.length, comptes, recommandations, avis };
}
