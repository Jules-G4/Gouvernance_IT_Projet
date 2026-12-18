/**
 * D-645 (RG-PA-BIB-09 à 11) : rapports d'ABSENCES de la bibliothèque People analytics. Calcul PUR, sur des lignes SANS nom, e-mail ni commentaire.
 * Population : absences VALIDÉES des 12 derniers mois (le télétravail n'est pas une absence ; les indisponibilités de freelances non plus).
 * Confidentialité renforcée (RGPD, art. 9 : santé) : (1) le motif est regroupé, jamais le détail médical : « Absence médicale » réunit maladie, accident et congé pathologique ;
 * (2) le seuil de 5 compte des PERSONNES, pas des demandes (une personne avec cinq arrêts ne fait pas un groupe) : on agrège d'abord une ligne par personne et par groupe ;
 * (3) un groupe de moins de 5 personnes est réuni ou masqué comme partout ailleurs (RG-PA-RAP-01, D-393).
 */
import { agreger, SEUIL_RAPPORT, type DimensionDef, type MesureDef, type Rapport } from "./rapports-regles";

export type GroupeMotif = "Congés payés" | "RTT" | "Absence médicale" | "Autres motifs";
/** Regroupement des motifs de la GTA : pas de détail médical dans les rapports. */
export function groupeMotif(type: string): GroupeMotif | null {
  if (type === "TELETRAVAIL") return null;
  if (type === "CP" || type === "CONGE_N1") return "Congés payés";
  if (type === "RTT") return "RTT";
  if (type === "Maladie" || type === "ACCIDENT_TRAVAIL" || type === "CONGE_PATHOLOGIQUE") return "Absence médicale";
  return "Autres motifs";
}

export interface LigneAbsence { personne: number; service: string; motif: string; mois: string; jours: number; demandes: number }
const ORDRE_MOTIFS: readonly string[] = ["Congés payés", "RTT", "Absence médicale", "Autres motifs"];
export const DIMENSIONS_ABSENCES: DimensionDef<LigneAbsence>[] = [
  { code: "service", libelle: "Service", cle: (l) => l.service || "Non renseigné" },
  { code: "motif", libelle: "Motif", cle: (l) => l.motif, ordre: ORDRE_MOTIFS },
  { code: "mois", libelle: "Mois", cle: (l) => l.mois },
];
const arrondi = (v: number) => Math.round(v * 10) / 10;
export const MESURES_ABSENCES: MesureDef<LigneAbsence>[] = [
  { code: "jours", libelle: "Jours d'absence", unite: "jours", calcul: (g) => arrondi(g.reduce((s, l) => s + l.jours, 0)) },
  { code: "demandes", libelle: "Demandes d'absence", unite: "demandes", calcul: (g) => g.reduce((s, l) => s + l.demandes, 0) },
  { code: "jours_par_personne", libelle: "Jours par personne concernée", unite: "jours", calcul: (g) => (g.length ? arrondi(g.reduce((s, l) => s + l.jours, 0) / g.length) : null) },
];

/** RG-PA-BIB-10 : une ligne par personne ET par groupe, puis agrégation (le seuil de 5 compte donc des personnes). `total.effectif` = personnes distinctes. */
export function rapportAbsences(brutes: LigneAbsence[], dimension: string, mesure: string): Rapport | null {
  const dim = DIMENSIONS_ABSENCES.find((d) => d.code === dimension), mes = MESURES_ABSENCES.find((m) => m.code === mesure);
  if (!dim || !mes) return null;
  const regrouper = (cle: (l: LigneAbsence) => string) => {
    const m = new Map<string, LigneAbsence>();
    for (const l of brutes) {
      const k = `${l.personne}|${cle(l)}`, x = m.get(k);
      if (x) { x.jours += l.jours; x.demandes += l.demandes; } else m.set(k, { ...l });
    }
    return [...m.values()];
  };
  const r = agreger(regrouper(dim.cle), dim, mes);
  const parPersonne = regrouper(() => "tous");
  const n = parPersonne.length;
  return { ...r, total: { libelle: "Total", valeur: n >= SEUIL_RAPPORT ? mes.calcul(parPersonne) : null, effectif: n }, libelleEffectif: "Personnes concernées" };
}
