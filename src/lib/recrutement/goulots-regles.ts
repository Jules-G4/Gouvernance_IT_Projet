/**
 * RG-REC-122 (D-284) : goulots du tunnel de recrutement (calcul PUR, agrégats seulement : aucun nom, aucune note, aucun motif).
 * Pour chaque étape active (Nouveau, Présélectionné, Entretien planifié, Offre envoyée) : durée moyenne passée dans l'étape par les candidatures
 * qui en sont sorties (vers l'étape suivante, un retour, un refus ou l'intégration), candidatures encore dans l'étape et leur ancienneté moyenne,
 * taux de passage à l'étape suivante (RG-REC-35). Goulot principal : étape la plus longue en moyenne, sur au moins SEUIL_GOULOT sorties.
 */
import { ecartJours } from "@/lib/absences/calendrier";
import { estColonne, type Colonne } from "./regles";

export const ETAPES_GOULOT: readonly Colonne[] = ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée"];
/** En dessous de ce nombre de sorties, la durée moyenne d'une étape n'est pas significative (même esprit que D-239). */
export const SEUIL_GOULOT = 3;

export interface PassageEtape { etape: Colonne; jours: number; termine: boolean }

/** Point 1 : passages d'une candidature, d'après son historique (dates de Paris AAAA-MM-JJ, dans l'ordre). */
export function passagesCarte(dateCandidature: string, mouvements: { jour: string; vers: string }[], dateRef: string): PassageEtape[] {
  const res: PassageEtape[] = [];
  let etape: Colonne = "Nouveau";
  let debut = dateCandidature;
  for (const m of [...mouvements].sort((a, b) => a.jour.localeCompare(b.jour))) {
    if (!estColonne(m.vers) || m.vers === etape) continue;
    res.push({ etape, jours: Math.max(0, ecartJours(debut, m.jour)), termine: true });
    etape = m.vers;
    debut = m.jour;
  }
  if (ETAPES_GOULOT.includes(etape)) res.push({ etape, jours: Math.max(0, ecartJours(debut, dateRef)), termine: false });
  return res;
}

export interface LigneGoulot { etape: Colonne; dureeMoyenne: number | null; sorties: number; enCours: number; ancienneteMoyenne: number | null; tauxSuivante: number | null }
const moyenne1 = (l: number[]) => (l.length === 0 ? null : Math.round((l.reduce((p, q) => p + q, 0) / l.length) * 10) / 10);

/** Points 2 et 3 : une ligne par étape active et le goulot principal (null si aucune étape n'a assez de sorties). */
export function goulots(passages: PassageEtape[][], taux: { de: Colonne; pourcent: number | null }[]): { lignes: LigneGoulot[]; principal: LigneGoulot | null } {
  const tous = passages.flat();
  const lignes = ETAPES_GOULOT.map((etape) => {
    const sortis = tous.filter((p) => p.etape === etape && p.termine).map((p) => p.jours);
    const encours = tous.filter((p) => p.etape === etape && !p.termine).map((p) => p.jours);
    return {
      etape, dureeMoyenne: moyenne1(sortis), sorties: sortis.length, enCours: encours.length, ancienneteMoyenne: moyenne1(encours),
      tauxSuivante: taux.find((t) => t.de === etape)?.pourcent ?? null,
    };
  });
  const candidats = lignes.filter((l) => l.sorties >= SEUIL_GOULOT && l.dureeMoyenne !== null && l.dureeMoyenne > 0);
  const principal = candidats.sort((a, b) => b.dureeMoyenne! - a.dureeMoyenne!)[0] ?? null;
  return { lignes, principal };
}
