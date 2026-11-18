import { ajouterJours } from "./calendrier";
import type { CreneauPartage } from "./services";

/** Événements de la liste du téléphone : ceux de la semaine affichée (navigation) ou, par défaut, ceux qui restent à venir. */
export function listeMobile(creneaux: CreneauPartage[], du: string, navigue: boolean, dateRef: string): CreneauPartage[] {
  const au = ajouterJours(du, 6);
  const semaine = creneaux.filter((c) => c.debut <= au && c.fin >= du);
  return navigue ? semaine : semaine.filter((c) => c.fin >= dateRef);
}

/** Groupement par jour (D-083 point 4) : chaque absence est rangée sous son premier jour visible (le début, ou le lundi affiché si elle a commencé avant). */
export function grouperParJour(creneaux: CreneauPartage[], du: string): { jour: string; creneaux: CreneauPartage[] }[] {
  const m = new Map<string, CreneauPartage[]>();
  for (const c of creneaux) {
    const j = c.debut > du ? c.debut : du;
    m.set(j, [...(m.get(j) ?? []), c]);
  }
  return [...m.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([jour, l]) => ({ jour, creneaux: l.sort((a, b) => a.nom.localeCompare(b.nom, "fr") || a.prenom.localeCompare(b.prenom, "fr")) }));
}

/** Précision courte sous le nom : rien pour une journée entière, « matin » ou « après-midi » pour une demi-journée, « jusqu'au ven. 18/12 » pour plusieurs jours. */
export function detailCourt(c: Pick<CreneauPartage, "debut" | "fin" | "debutApresMidi" | "finAMidi">, jourCourt: (d: string) => string): string {
  if (c.debut === c.fin) return c.debutApresMidi ? "après-midi" : c.finAMidi ? "matin" : "";
  return `jusqu'au ${jourCourt(c.fin)}`;
}
