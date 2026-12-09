/**
 * Filtre pur de la liste des onboardings (D-355, audit Onboarding 09/12) : recherche par nom ou poste et filtre par statut,
 * portés par l'URL (?q=…&statut=…) pour survivre au retour de page. Aucune donnée nouvelle : filtre l'existant.
 */
export const STATUTS_ONBOARDING_FILTRE = ["arrivee_a_venir", "en_cours", "collaborateur_cree"] as const;
export type StatutOnboardingFiltre = (typeof STATUTS_ONBOARDING_FILTRE)[number];

type Ligne = { prenom: string; nom: string; poste: string; statut: string };

const sansAccent = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function lireFiltreOnboarding(sp: { q?: string | string[]; statut?: string | string[] }): { q: string; statut: StatutOnboardingFiltre | "" } {
  const un = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const statut = un(sp.statut);
  return { q: un(sp.q).trim().slice(0, 80), statut: (STATUTS_ONBOARDING_FILTRE as readonly string[]).includes(statut) ? (statut as StatutOnboardingFiltre) : "" };
}

export function filtrerOnboardings<T extends Ligne>(lignes: T[], f: { q: string; statut: string }): T[] {
  const q = sansAccent(f.q);
  return lignes.filter((l) => (!f.statut || l.statut === f.statut) && (!q || sansAccent(`${l.prenom} ${l.nom} ${l.poste}`).includes(q)));
}
