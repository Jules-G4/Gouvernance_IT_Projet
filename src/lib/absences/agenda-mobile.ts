import { ajouterJours } from "./calendrier";
import type { CreneauPartage } from "./services";

/** Événements de la liste du téléphone : ceux de la semaine affichée (navigation) ou, par défaut, ceux qui restent à venir. */
export function listeMobile(creneaux: CreneauPartage[], du: string, navigue: boolean, dateRef: string): CreneauPartage[] {
  const au = ajouterJours(du, 6);
  const semaine = creneaux.filter((c) => c.debut <= au && c.fin >= du);
  return navigue ? semaine : semaine.filter((c) => c.fin >= dateRef);
}
