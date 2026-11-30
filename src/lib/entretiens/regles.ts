/**
 * Règles du module Entretiens (RG-ENT-01 à 20) : fonctions pures, sans accès aux données, testées dans
 * tests/entretiens-regles.test.ts. Les contrôles décisifs (droits, transitions, poids) sont refaits par le serveur et la base.
 */
import { calculerValideur, estActifLe, JAMAIS_DELEGATAIRE, RH_DESIGNES, type PersonneAbs } from "@/lib/absences/valideur";

export type Profil = "RH_ADMIN" | "MANAGER" | "COLLABORATEUR";
export type Vue = "rh" | "manager" | "collaborateur";

export const TYPES_CAMPAGNE = ["annuel", "parcours", "mi_annee"] as const;
export type TypeCampagne = (typeof TYPES_CAMPAGNE)[number];
export const LIBELLE_TYPE: Record<TypeCampagne, string> = { annuel: "Annuel d'évaluation", parcours: "Parcours professionnel", mi_annee: "Mi-année" };

export const STATUTS = ["brouillon", "en_cours", "soumis", "signe", "non_realise_depart", "annule"] as const;
export type StatutEntretien = (typeof STATUTS)[number];
export const LIBELLE_STATUT: Record<StatutEntretien, string> = {
  brouillon: "Brouillon", en_cours: "En cours", soumis: "Soumis", signe: "Signé", non_realise_depart: "Non réalisé — départ", annule: "Annulé",
};

/** États d'une campagne (RG-ENT-21, 22) : Ouverte et Clôturée se déduisent de la date ; Annulée est irréversible. */
export type EtatCampagne = "brouillon" | "ouverte" | "cloturee" | "annulee";
export const LIBELLE_ETAT_CAMPAGNE: Record<EtatCampagne, string> = { brouillon: "À lancer", ouverte: "Ouverte", cloturee: "Clôturée", annulee: "Annulée" };
export function etatCampagne(statut: string, dateCloture: string, jour: string): EtatCampagne {
  if (statut === "annulee") return "annulee";
  if (statut !== "lancee") return "brouillon";
  return jour > dateCloture ? "cloturee" : "ouverte";
}

/** Motifs d'annulation : LISTE FERMÉE (avis RGPD, point 1) ; le complément libre fait 200 caractères au plus et ne quitte jamais l'écran du RH. */
export const MOTIFS_ANNULATION = ["creee_par_erreur", "changement_calendrier", "reorganisation", "autre"] as const;
export type MotifAnnulation = (typeof MOTIFS_ANNULATION)[number];
export const LIBELLE_MOTIF: Record<MotifAnnulation, string> = {
  creee_par_erreur: "Campagne créée par erreur", changement_calendrier: "Changement de calendrier", reorganisation: "Réorganisation", autre: "Autre motif",
};
export const COMPLEMENT_MAX = 200;

/** Notation à 5 niveaux (RG-ENT-07) : l'entier sert à comparer deux années. */
export const NIVEAUX = ["Insuffisant", "À améliorer", "Atteint", "Dépasse les attentes", "Exceptionnel"] as const;
export const libelleNiveau = (n: number | null | undefined): string | null => (n && n >= 1 && n <= 5 ? NIVEAUX[n - 1] : null);

export const STATUTS_OBJECTIF = ["non_demarre", "en_cours", "atteint", "non_atteint"] as const;
export type StatutObjectif = (typeof STATUTS_OBJECTIF)[number];
export const LIBELLE_OBJECTIF: Record<StatutObjectif, string> = { non_demarre: "Non démarré", en_cours: "En cours", atteint: "Atteint", non_atteint: "Non atteint" };

export const FICTIF_BANDEAU = "Document fictif — projet pédagogique";

export const LIMITES = { bilan: 3000, souhait: 1000, actions: 2000, commentaire: 2000, objectif: 200, commentaireCompetence: 1000, suivi: 500 } as const;

// ---------------------------------------------------------------------------
// Objectifs (RG-ENT-08)
// ---------------------------------------------------------------------------
export interface ObjectifSaisi { intitule: string; indicateur: string | null; echeance: string | null; poids: number }

export type ControleSoumission = { ok: true } | { ok: false; code: string; somme?: number; nombre?: number };

/** Mêmes contrôles et même ordre que la base (ent_controler_soumission) : nombre, champs, poids > 0, somme = 100 %, notes, évaluation. */
export function controlerSoumission(
  type: TypeCampagne, objectifs: ObjectifSaisi[], notes: (number | null)[], evaluation: number | null,
): ControleSoumission {
  if (type === "parcours") return { ok: true };
  if (objectifs.length < 3 || objectifs.length > 5) return { ok: false, code: "ENT_NB_OBJECTIFS", nombre: objectifs.length };
  if (objectifs.some((o) => !o.indicateur?.trim() || !o.echeance)) return { ok: false, code: "ENT_OBJECTIF_INCOMPLET" };
  if (objectifs.some((o) => !(o.poids > 0))) return { ok: false, code: "ENT_POIDS_NUL" };
  const somme = objectifs.reduce((n, o) => n + o.poids, 0);
  if (somme !== 100) return { ok: false, code: "ENT_SOMME_POIDS", somme };
  const manquantes = notes.filter((n) => n === null).length;
  if (manquantes) return { ok: false, code: "ENT_COMPETENCES_NON_NOTEES", nombre: manquantes };
  if (evaluation === null) return { ok: false, code: "ENT_EVALUATION_MANQUANTE" };
  return { ok: true };
}

export const noteValide = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 5;

/** Objectif en retard : échéance dépassée et pas « Atteint » / « Non atteint » (RG-ENT-15). */
export const objectifEnRetard = (o: { echeance: string | null; statut: StatutObjectif }, jour: string) =>
  o.echeance !== null && o.echeance < jour && (o.statut === "non_demarre" || o.statut === "en_cours");

// ---------------------------------------------------------------------------
// Suivi de campagne (RG-ENT-12)
// ---------------------------------------------------------------------------
export function pourcentComplete(statuts: StatutEntretien[]): number {
  const base = statuts.filter((s) => s !== "non_realise_depart" && s !== "annule");
  if (!base.length) return 0;
  return Math.round((base.filter((s) => s === "signe").length * 100) / base.length);
}

/** Retardataire : non Signé APRÈS la date de clôture (la clôture elle-même n'est pas en retard), hors « Non réalisé ». */
export const estRetardataire = (statut: StatutEntretien, dateCloture: string, jour: string) =>
  jour > dateCloture && statut !== "signe" && statut !== "non_realise_depart" && statut !== "annule";

// ---------------------------------------------------------------------------
// Historique et 9-box (RG-ENT-17, 19)
// ---------------------------------------------------------------------------
export type Evolution = "hausse" | "baisse" | "stable" | null;
export const evolution = (courant: number, precedent: number | null): Evolution =>
  precedent === null ? null : courant > precedent ? "hausse" : courant < precedent ? "baisse" : "stable";
export const FLECHE: Record<Exclude<Evolution, null>, string> = { hausse: "↑", baisse: "↓", stable: "=" };

/** Axe X de la 9-box (Q-04, option A) : 1-2 → 1 (faible) ; 3 → 2 (moyen) ; 4-5 → 3 (fort). */
export const colonne9box = (evaluation: number): 1 | 2 | 3 => (evaluation <= 2 ? 1 : evaluation === 3 ? 2 : 3);
export const LIBELLE_PERF = ["Performance faible", "Performance moyenne", "Performance forte"] as const;
export const LIBELLE_POTENTIEL = ["Potentiel faible", "Potentiel moyen", "Potentiel fort"] as const;

// ---------------------------------------------------------------------------
// Évaluateur (RG-ENT-28, D-132, D-137) : id_manager actif (freelance compris), sinon N+1 actif, sinon RH_ADMIN désigné
// ---------------------------------------------------------------------------
const rhPossible = (p: PersonneAbs | undefined, jour: string, sauf: number): p is PersonneAbs =>
  !!p && p.profil === "RH_ADMIN" && estActifLe(p, jour) && p.typeContrat !== "Freelance" && p.id !== sauf && !JAMAIS_DELEGATAIRE.includes(p.id);

/**
 * Évaluateur de `p` (RG-ENT-28) : son `id_manager` s'il est actif, QUEL QUE SOIT SON CONTRAT (1096, freelance, évalue 1099) ;
 * sinon le premier manager actif au-dessus (même calcul que l'équipe, RG-GTA-142) ; sinon le RH_ADMIN désigné du service.
 * Jamais la personne évaluée (D-031). Null si personne ne convient.
 */
export function evaluateurPour(p: PersonneAbs, personnes: ReadonlyMap<number, PersonneAbs>, jour: string): number | null {
  const v = calculerValideur(p, "CP", personnes, jour);
  if (v.via === "manager") return v.ids[0];
  const designe = personnes.get(RH_DESIGNES[p.codeService] ?? 0);
  if (rhPossible(designe, jour, p.id)) return designe.id;
  const repli = [...personnes.values()].filter((x) => rhPossible(x, jour, p.id)).map((x) => x.id).sort((a, b) => a - b);
  return repli[0] ?? null;
}

/** Évaluateur de chaque personne ACTIVE (clé = id de la personne évaluée). */
export function calculerEvaluateurs(personnes: ReadonlyMap<number, PersonneAbs>, jour: string): Record<string, number> {
  const r: Record<string, number> = {};
  for (const p of personnes.values()) {
    if (!estActifLe(p, jour)) continue;
    const e = evaluateurPour(p, personnes, jour);
    if (e !== null) r[String(p.id)] = e;
  }
  return r;
}

/** RG-ENT-27 : population cible d'un filtre = TOUS les actifs, freelances et stagiaires compris (la base refait le calcul). */
export function populationCible(personnes: Iterable<PersonneAbs>, type: "tous" | "service" | "contrat", valeur: string | null, jour: string): number[] {
  return [...personnes]
    .filter((p) => estActifLe(p, jour))
    .filter((p) => type === "tous" || (type === "service" ? p.codeService === valeur : p.typeContrat === valeur))
    .map((p) => p.id)
    .sort((a, b) => a - b);
}

// ---------------------------------------------------------------------------
// Bonus CDC §8.1 : entretien de parcours professionnel dû (RG-ENT-29, D-133 ; C. trav., art. L6315-1, simplifié)
// ---------------------------------------------------------------------------
export type MotifParcoursDu = "premiere_annee" | "plus_4_ans" | "aucun";
export interface ParcoursDu { du: boolean; motif: MotifParcoursDu | null; libelle: string | null }

/** Même jour, `n` ans plus tard (le 29/02 retombe sur le 28/02 d'une année non bissextile). */
function plusAns(iso: string, n: number): string {
  const [a, m, j] = iso.slice(0, 10).split("-").map(Number);
  const d = new Date(Date.UTC(a + n, m - 1, j));
  if (d.getUTCMonth() !== m - 1) d.setUTCDate(0);
  return d.toISOString().slice(0, 10);
}

/**
 * RG-ENT-29 : pour une personne ACTIVE à la date `jour`, l'entretien de parcours est dû si
 *  1. 1re année : embauche il y a moins d'un an (échéance = embauche + 1 an) ;
 *  2. plus de 4 ans : dernier entretien de parcours SIGNÉ finalisé il y a plus de 4 ans ;
 *  3. aucun : aucun entretien de parcours signé et ancienneté d'au moins un an.
 * `dernierSigneLe` : date de finalisation du dernier entretien de parcours signé (null si aucun). Calcul pur, testé.
 */
export function parcoursDu(dateEmbauche: string, dernierSigneLe: string | null, jour: string): ParcoursDu {
  const unAn = plusAns(dateEmbauche, 1);
  if (jour < unAn) return { du: true, motif: "premiere_annee", libelle: `Dû — 1re année (avant le ${dateFr(unAn)})` };
  if (dernierSigneLe === null) return { du: true, motif: "aucun", libelle: "Dû — aucun entretien de parcours enregistré" };
  if (plusAns(dernierSigneLe, 4) < jour) return { du: true, motif: "plus_4_ans", libelle: `Dû — dernier entretien le ${dateFr(dernierSigneLe)}` };
  return { du: false, motif: null, libelle: null };
}

export const dateFr = (iso: string | null | undefined) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");
