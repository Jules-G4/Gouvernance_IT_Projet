/**
 * Calendrier des entretiens (D-159, RG-REC-26) : fonctions pures de mise en page (aucune règle métier, aucune donnée en plus).
 * Grille horaire des vues Jour et Semaine : plage d'heures affichée, position et hauteur d'un créneau, créneaux côte à côte quand ils se chevauchent.
 */
export interface CreneauGrille { id: string; heure: string; dureeMinutes: number }

const HEURE_DEBUT_DEFAUT = 8;
const HEURE_FIN_DEFAUT = 19;
export const minutesDe = (heure: string) => Number(heure.slice(0, 2)) * 60 + Number(heure.slice(3, 5));

/** Plage d'heures (débuts et fins arrondis à l'heure) : 8 h – 19 h par défaut, élargie pour que tout entretien soit visible. */
export function plageHeures(creneaux: readonly CreneauGrille[]): { debut: number; fin: number } {
  let debut = HEURE_DEBUT_DEFAUT;
  let fin = HEURE_FIN_DEFAUT;
  for (const c of creneaux) {
    const d = minutesDe(c.heure);
    debut = Math.min(debut, Math.floor(d / 60));
    fin = Math.max(fin, Math.min(24, Math.ceil((d + c.dureeMinutes) / 60)));
  }
  return { debut, fin };
}

/** Position verticale (en %) et hauteur (en %) d'un créneau dans la plage affichée. */
export function positionVerticale(c: CreneauGrille, plage: { debut: number; fin: number }): { haut: number; hauteur: number } {
  const total = (plage.fin - plage.debut) * 60;
  const d = minutesDe(c.heure) - plage.debut * 60;
  return { haut: (d / total) * 100, hauteur: (Math.min(c.dureeMinutes, total - d) / total) * 100 };
}

/** Voie (colonne) de chaque créneau d'un même jour et nombre de voies de son groupe de chevauchement : sert à les afficher côte à côte. */
export function voies<T extends CreneauGrille>(creneaux: readonly T[]): { creneau: T; voie: number; nbVoies: number }[] {
  const tries = [...creneaux].sort((a, b) => minutesDe(a.heure) - minutesDe(b.heure) || a.id.localeCompare(b.id));
  const res: { creneau: T; voie: number; nbVoies: number }[] = [];
  let groupe: typeof res = [];
  let finGroupe = -1;
  let finsVoies: number[] = [];
  const fermer = () => { for (const g of groupe) g.nbVoies = finsVoies.length; res.push(...groupe); groupe = []; finsVoies = []; };
  for (const c of tries) {
    const d = minutesDe(c.heure);
    if (groupe.length > 0 && d >= finGroupe) fermer();
    let v = finsVoies.findIndex((f) => f <= d);
    if (v === -1) { v = finsVoies.length; finsVoies.push(0); }
    finsVoies[v] = d + c.dureeMinutes;
    finGroupe = Math.max(finGroupe, d + c.dureeMinutes);
    groupe.push({ creneau: c, voie: v, nbVoies: 1 });
  }
  fermer();
  return res;
}
