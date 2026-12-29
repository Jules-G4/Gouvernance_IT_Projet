/** Formats d'affichage de la feuille de temps (RG-GTA-208 à 213) : heures « 7 h 30 », dates JJ/MM/AAAA, jours de la semaine. Aucune règle métier. */
export const heuresTexte = (n: number): string => {
  const m = Math.round(Math.abs(n) * 60);
  return `${n < 0 ? "−" : ""}${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
};
export const joursTexte = (n: number): string => `${String(n).replace(".", ",")} j`;
export const dateFr = (iso: string): string => iso.split("-").reverse().join("/");
const NOMS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
export const nomDuJour = (iso: string): string => NOMS[(new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7];
export const plagesTexte = (p: [string, string][]): string => (p.length ? p.map(([a, b]) => `${a.replace(":", " h ")} – ${b.replace(":", " h ")}`).join(" et ") : "—");
