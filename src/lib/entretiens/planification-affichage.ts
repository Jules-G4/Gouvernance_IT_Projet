/**
 * Aides d'affichage de la page « Programmer l'entretien » (RG-ENT-62, D-672) : libellés de dates et d'heures, calcul pur sans accès aux données.
 * Séparées du composant pour être testées chiffre par chiffre ; les règles (limites, conflits, droits) restent dans creneaux.ts et creneaux-service.ts.
 */
export const NOMS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi"];
export const JOURS_COURTS = ["Lun", "Mar", "Mer", "Jeu", "Ven"];
export const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const h = (t: string) => t.replace(":", " h ").replace(" h 00", " h").trim();
export const jourLong = (j: string) => { const d = new Date(`${j}T12:00:00Z`); const i = (d.getUTCDay() + 6) % 7; return `${NOMS[i] ?? "jour"} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
export const abrev = (j: string) => { const d = new Date(`${j}T12:00:00Z`); return { mois: MOIS[d.getUTCMonth()].slice(0, 3).toUpperCase(), jour: String(d.getUTCDate()).padStart(2, "0") }; };
export const fin = (heure: string, duree: number) => { const [a, b] = heure.split(":").map(Number); const t = a * 60 + b + duree; return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };
export const initiales = (nom: string) => nom.split(/\s+/).filter(Boolean).slice(0, 2).map((m) => m[0]).join("").toUpperCase();
