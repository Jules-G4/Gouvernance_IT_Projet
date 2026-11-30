/** Lectures mémorisées le temps d'UNE demande (titre de page et contenu partagent la même lecture). Aucune mise en cache entre deux visiteurs : l'état d'une offre se lit à chaque affichage. */
import { cache } from "react";
import { offrePublique, offresPubliques } from "./service";

export const lireOffre = cache(async (reference: string) => {
  try { return { ok: true as const, offre: await offrePublique(reference) }; } catch { return { ok: false as const }; }
});
export const lireOffres = cache(async () => {
  try { return { ok: true as const, offres: await offresPubliques() }; } catch { return { ok: false as const }; }
});
