/** D-203 : constantes et calcul pur des événements du calendrier (utilisables par l'écran, sans accès serveur). */
export interface EvenementVue { id: string; date: string; heure: string; dureeMinutes: number; titre: string; note: string }
export const DUREES_EVENEMENT = [15, 30, 45, 60, 90, 120, 240, 480] as const;

/** Un créneau proposé chevauche-t-il une ligne de l'agenda ? Avertissement, jamais un blocage. */
export function chevauche(heure: string, dureeMinutes: number, l: { heure: string; dureeMinutes: number }): boolean {
  const m = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
  return m(heure) < m(l.heure) + l.dureeMinutes && m(l.heure) < m(heure) + dureeMinutes;
}

/** D-203 : « HH:MM » + minutes → « HH:MM » (borné à 23:59, la fenêtre ne planifie pas après minuit). */
export function heureFin(heure: string, dureeMinutes: number): string {
  const t = Math.min(23 * 60 + 59, Number(heure.slice(0, 2)) * 60 + Number(heure.slice(3, 5)) + dureeMinutes);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/** D-203 : « Présentiel : Noe TEST-Data » → { nature, objet } ; un événement sans « : » n'a pas de nature. */
export function decouperLibelle(libelle: string, genre: string): { nature: string | null; objet: string } {
  const i = libelle.indexOf(" : ");
  if (genre === "entretien" && i > 0) return { nature: libelle.slice(0, i), objet: libelle.slice(i + 3) };
  return { nature: null, objet: libelle };
}

/** D-203 : disponibilité du créneau choisi face à l'agenda du jour (avertissement seulement, jamais un blocage). */
export function evaluerDisponibilite(
  heure: string, dureeMinutes: number, lignes: { heure: string; dureeMinutes: number; libelle: string; genre: string }[],
): { etat: "incomplet" } | { etat: "dispo" } | { etat: "pas_dispo"; conflits: { heure: string; fin: string; libelle: string; genre: string }[] } {
  if (!/^\d{2}:\d{2}/.test(heure)) return { etat: "incomplet" };
  const conflits = lignes.filter((l) => chevauche(heure, dureeMinutes, l)).map((l) => ({ heure: l.heure, fin: heureFin(l.heure, l.dureeMinutes), libelle: l.libelle, genre: l.genre }));
  return conflits.length ? { etat: "pas_dispo", conflits } : { etat: "dispo" };
}
