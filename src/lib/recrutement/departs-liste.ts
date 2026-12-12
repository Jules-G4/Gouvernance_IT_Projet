/**
 * Filtre pur de la liste des départs (offboarding), jumeau de onboarding-liste.ts (D-355) : recherche par nom ou poste et filtre par statut,
 * portés par l'URL (?q=…&statut=…). Aucune donnée nouvelle. Les dossiers en cours passent avant les terminés et annulés.
 */
export const STATUTS_DEPART_FILTRE = ["en_cours", "termine", "annule"] as const;
export type StatutDepartFiltre = (typeof STATUTS_DEPART_FILTRE)[number];

type Ligne = { nom: string; poste: string | null; statut: string; dateDepart: string };
const sansAccent = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function lireFiltreDeparts(sp: { q?: string | string[]; statut?: string | string[] }): { q: string; statut: StatutDepartFiltre | "" } {
  const un = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const statut = un(sp.statut);
  return { q: un(sp.q).trim().slice(0, 80), statut: (STATUTS_DEPART_FILTRE as readonly string[]).includes(statut) ? (statut as StatutDepartFiltre) : "" };
}

export function filtrerDeparts<T extends Ligne>(lignes: T[], f: { q: string; statut: string }): T[] {
  const q = sansAccent(f.q);
  return lignes
    .filter((l) => (!f.statut || l.statut === f.statut) && (!q || sansAccent(`${l.nom} ${l.poste ?? ""}`).includes(q)))
    .sort((a, b) => Number(b.statut === "en_cours") - Number(a.statut === "en_cours") || a.dateDepart.localeCompare(b.dateDepart));
}
