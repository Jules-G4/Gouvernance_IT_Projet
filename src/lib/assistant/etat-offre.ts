/**
 * État minimal du formulaire « Nouvelle offre », partagé avec le panneau de Jules (D-640) : trois indicateurs vrai/faux et la page, jamais une valeur saisie.
 * Le formulaire publie, le panneau lit (useSyncExternalStore). Aucune donnée ne quitte le navigateur ; aucun droit n'est donné.
 */
export interface EtatOffre { page: 1 | 2; intitule: boolean; competences: boolean; relu: boolean }

let courant: EtatOffre | null = null;
const abonnes = new Set<() => void>();

export const lireEtatOffre = (): EtatOffre | null => courant;
export const abonnerEtatOffre = (f: () => void): (() => void) => { abonnes.add(f); return () => { abonnes.delete(f); }; };
export function publierEtatOffre(e: EtatOffre | null): void {
  if (courant && e && courant.page === e.page && courant.intitule === e.intitule && courant.competences === e.competences && courant.relu === e.relu) return; // référence stable
  courant = e;
  abonnes.forEach((f) => f());
}
