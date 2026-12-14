/**
 * D-327 (RG-REC-139) : motif légal, dates et précision d'un CDD. Calcul PUR (aucune base, aucun navigateur).
 * Sources : Code du travail, art. L1242-2 (cas de recours), L1242-3 (insertion, formation), L1242-7 (terme précis ou non), L1242-8 et L1242-8-1 (durées maximales),
 * L1242-12 (le contrat mentionne le motif précis). Simplification assumée (docs/regles/simplifications.md) : les durées maximales sont signalées
 * (avertissement), jamais bloquantes, car elles dépendent aussi de la convention collective ; seule une date de fin avant la date de début est refusée.
 * Le motif n'est JAMAIS visible des candidats : il est stocké hors de la table des offres et lu seulement par le manager auteur et le service RH.
 */
import { estDateIso } from "@/lib/absences/calendrier";

export interface MotifCdd {
  code: string; libelle: string; article: string;
  /** Le terme précis n'est pas obligatoire (L1242-7) : la date de fin peut rester vide. */ termeImprecis: boolean;
  /** La précision est obligatoire (L1242-12 : nom et qualification du salarié remplacé…). */ precisionObligatoire: boolean;
  /** Question posée dans le champ « précision ». */ aide: string;
  /** Durée maximale en mois signalée (L1242-8), sinon null. */ dureeMaxMois: number | null;
  /** D-427 : motif de remplacement d'un SALARIÉ de l'entreprise : le salarié remplacé se choisit dans une liste (obligatoire). */ remplaceSalarie?: boolean;
}

const REMPL = "Nom et qualification du salarié remplacé (ou poste, si la personne ne doit pas être nommée dans la demande).";
const REMPL_SALARIE = "Qualification (poste, fonction) du salarié remplacé : son nom est choisi dans la liste ci-dessus.";
export const MOTIFS_CDD: readonly MotifCdd[] = [
  { code: "REMPL_ABSENCE", libelle: "Remplacement d'un salarié absent", article: "L1242-2, 1°, a", termeImprecis: true, precisionObligatoire: true, aide: REMPL_SALARIE, dureeMaxMois: 18, remplaceSalarie: true },
  { code: "REMPL_TEMPS_PARTIEL", libelle: "Remplacement d'un salarié passé provisoirement à temps partiel", article: "L1242-2, 1°, b", termeImprecis: false, precisionObligatoire: true, aide: REMPL_SALARIE, dureeMaxMois: 18, remplaceSalarie: true },
  { code: "REMPL_SUSPENSION", libelle: "Remplacement d'un salarié dont le contrat est suspendu", article: "L1242-2, 1°, c", termeImprecis: true, precisionObligatoire: true, aide: REMPL_SALARIE, dureeMaxMois: 18, remplaceSalarie: true },
  { code: "REMPL_DEPART_SUPPRESSION", libelle: "Départ définitif d'un salarié, avant la suppression de son poste", article: "L1242-2, 1°, d", termeImprecis: false, precisionObligatoire: true, aide: "Poste concerné et date prévue de suppression (consultation du CSE si elle existe).", dureeMaxMois: 24 },
  { code: "ATTENTE_CDI", libelle: "Attente de l'entrée en service d'un salarié recruté en CDI", article: "L1242-2, 1°, e", termeImprecis: true, precisionObligatoire: true, aide: "Poste du salarié recruté en CDI et date d'entrée prévue.", dureeMaxMois: 9 },
  { code: "ACCROISSEMENT", libelle: "Accroissement temporaire d'activité", article: "L1242-2, 2°", termeImprecis: false, precisionObligatoire: true, aide: "Nature de l'accroissement d'activité (projet, pic saisonnier, commande…).", dureeMaxMois: 18 },
  { code: "SAISONNIER", libelle: "Emploi à caractère saisonnier", article: "L1242-2, 3°", termeImprecis: true, precisionObligatoire: false, aide: "Précision utile (saison concernée).", dureeMaxMois: null },
  { code: "USAGE", libelle: "Emploi d'usage (secteur où le CDI n'est pas d'usage)", article: "L1242-2, 3°", termeImprecis: true, precisionObligatoire: true, aide: "Secteur d'activité et texte (décret, convention ou accord étendu) qui autorise ce recours.", dureeMaxMois: null },
  { code: "REMPL_NON_SALARIE", libelle: "Remplacement d'un chef d'entreprise, artisan, profession libérale ou conjoint participant", article: "L1242-2, 4°", termeImprecis: false, precisionObligatoire: true, aide: REMPL, dureeMaxMois: 18 },
  { code: "REMPL_EXPLOITANT_AGRICOLE", libelle: "Remplacement d'un exploitant ou chef d'entreprise agricole (ou aide familial, associé, conjoint)", article: "L1242-2, 5°", termeImprecis: false, precisionObligatoire: true, aide: REMPL, dureeMaxMois: 18 },
  { code: "OBJET_DEFINI", libelle: "Recrutement d'ingénieurs et de cadres pour un objet défini", article: "L1242-2, 6° et L1242-8-1", termeImprecis: false, precisionObligatoire: true, aide: "Objet défini (mission ou projet) et texte (accord de branche ou d'entreprise) qui autorise ce contrat.", dureeMaxMois: 36 },
  { code: "INSERTION", libelle: "Recrutement de personnes sans emploi rencontrant des difficultés d'insertion", article: "L1242-3, 1°", termeImprecis: false, precisionObligatoire: false, aide: "Dispositif concerné (convention, aide, accompagnement).", dureeMaxMois: null },
  { code: "FORMATION", libelle: "Complément de formation professionnelle du salarié", article: "L1242-3, 2°", termeImprecis: false, precisionObligatoire: false, aide: "Formation concernée.", dureeMaxMois: null },
];

export const CODES_MOTIF_CDD = MOTIFS_CDD.map((m) => m.code);
export const motifCdd = (code: string | null | undefined): MotifCdd | null => MOTIFS_CDD.find((m) => m.code === code) ?? null;

export interface SaisieCdd { motif: string; dateDebut: string; dateFin: string; precision: string; /** D-427 : identifiant du salarié remplacé (liste déroulante). */ salarie?: string }
export interface ValeursCdd { motif: string; date_debut: string; date_fin: string; precision: string; salarie_remplace: number | null }

export const lireSaisieCdd = (b: Record<string, unknown>): SaisieCdd => {
  const t = (k: string) => (typeof b[k] === "string" ? (b[k] as string).trim() : "");
  return { motif: t("cddMotif"), dateDebut: t("cddDateDebut"), dateFin: t("cddDateFin"), precision: t("cddPrecision"), salarie: t("cddSalarie") };
};

/** Nombre de mois entiers entre deux dates AAAA-MM-JJ (la fin est incluse : 1er janvier au 31 décembre = 12 mois). */
export function moisEntre(debut: string, fin: string): number {
  const [a, m, j] = debut.split("-").map(Number); const [a2, m2, j2] = fin.split("-").map(Number);
  const lendemain = new Date(Date.UTC(a2, m2 - 1, j2 + 1));
  let mois = (lendemain.getUTCFullYear() - a) * 12 + (lendemain.getUTCMonth() + 1 - m);
  if (lendemain.getUTCDate() < j) mois -= 1;
  return mois;
}

export function validerCdd(s: SaisieCdd): { erreurs: Record<string, string>; avertissements: string[]; valeurs: ValeursCdd | null } {
  const e: Record<string, string> = {}; const avert: string[] = [];
  const m = motifCdd(s.motif);
  if (!m) e.cddMotif = "Choisis le motif de recours au CDD dans la liste.";
  if (!s.dateDebut || !estDateIso(s.dateDebut)) e.cddDateDebut = "Saisis la date de début prévue du CDD.";
  if (s.dateFin && !estDateIso(s.dateFin)) e.cddDateFin = "La date de fin n'est pas une date valide.";
  else if (s.dateFin && !e.cddDateDebut && s.dateFin < s.dateDebut) e.cddDateFin = "La date de fin doit être le jour du début ou après.";
  else if (!s.dateFin && m && !m.termeImprecis) e.cddDateFin = "Ce motif impose une date de fin précise (art. L1242-7). Saisis-la.";
  // D-427 (RG-REC-139 bis) : pour un remplacement de salarié, le salarié remplacé est choisi dans la liste (le serveur revérifie son appartenance à l'équipe)
  if (m?.remplaceSalarie && !/^[1-9]\d{0,9}$/.test(s.salarie ?? "")) e.cddSalarie = "Choisis le salarié remplacé dans la liste.";
  if (s.precision.length > 255) e.cddPrecision = "La précision fait 255 caractères au plus.";
  else if (/^[=+\-@]/.test(s.precision)) e.cddPrecision = "Ce texte ne peut pas commencer par =, +, - ou @. Retire ce caractère.";
  else if (m?.precisionObligatoire && !s.precision) e.cddPrecision = "Ce motif demande une précision : elle sera reprise dans le contrat (art. L1242-12).";
  if (m?.dureeMaxMois && s.dateFin && !e.cddDateFin && !e.cddDateDebut && moisEntre(s.dateDebut, s.dateFin) > m.dureeMaxMois) {
    avert.push(`Durée supérieure à ${m.dureeMaxMois} mois : c'est au-delà du maximum légal pour ce motif (art. L1242-8). Vérifie avec le service RH.`);
  }
  if (Object.keys(e).length) return { erreurs: e, avertissements: avert, valeurs: null };
  return { erreurs: {}, avertissements: avert, valeurs: { motif: s.motif, date_debut: s.dateDebut, date_fin: s.dateFin, precision: s.precision, salarie_remplace: m?.remplaceSalarie ? Number(s.salarie ?? "") : null } };
}
