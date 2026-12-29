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
/** Phrase d'aide sous le choix du type : l'entretien professionnel (parcours) n'est pas l'entretien annuel d'évaluation (CDC §8.1, C. trav. art. L6315-1). */
export const AIDE_TYPE: Record<TypeCampagne, string> = {
  annuel: "Évalue l'année écoulée et fixe les objectifs de la suivante : notes de compétences, objectifs, évaluation globale. Alimente l'historique et la grille 9-box.",
  parcours: "Porte sur le parcours et l'avenir, sans évaluer : bilan du parcours, souhaits d'évolution et de formation. Aucune note, aucun objectif, rien dans la grille 9-box.",
  mi_annee: "Point d'étape en cours d'année : bilan et avancement des objectifs de l'annuel. Aucune note, aucune évaluation globale.",
};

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
  if (type === "parcours" || type === "mi_annee") return { ok: true };   // RG-ENT-11, RG-ENT-58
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
// Prochaine étape, frise, inactivité, pastilles (RG-ENT-29 ; lot 0 du 14/12/2026)
// ---------------------------------------------------------------------------
/** Seuil proposé et validé (V2) : « sans action depuis N jours » apparaît à partir de 7 jours. */
export const SEUIL_SANS_ACTION = 7;

/** Qui doit agir maintenant (RG-ENT-29, V3) : « Le manager » sauf si l'évaluateur n'est pas MANAGER (RG-ENT-04), alors « L'évaluateur ». Null hors parcours normal. */
export function prochaineEtape(statut: StatutEntretien, vu: boolean, evaluateurEstManager: boolean): string | null {
  const qui = evaluateurEstManager ? "Le manager" : "L'évaluateur";
  if (statut === "brouillon") return `${qui} doit commencer`;
  if (statut === "en_cours") return `${qui} ${evaluateurEstManager ? "remplit" : "remplit l'entretien"}`;
  if (statut === "soumis") return vu ? `${qui} doit finaliser` : "Le collaborateur doit prendre connaissance";
  if (statut === "signe") return "Terminé";
  return null;
}

/** Jours depuis la dernière modification, pour un entretien encore à faire et inchangé depuis au moins SEUIL_SANS_ACTION jours ; sinon null. */
export function joursSansAction(statut: StatutEntretien, modifieLe: string | null, jour: string): number | null {
  if (!modifieLe || statut === "signe" || statut === "annule" || statut === "non_realise_depart") return null;
  const n = Math.floor((Date.parse(`${jour}T00:00:00Z`) - Date.parse(`${modifieLe.slice(0, 10)}T00:00:00Z`)) / 86_400_000);
  return Number.isFinite(n) && n >= SEUIL_SANS_ACTION ? n : null;
}

/** Les 5 étapes du parcours, chacune avec la date de son passage (ou null si non atteinte). */
export const ETAPES = ["Brouillon", "En cours", "Soumis", "Vu", "Signé"] as const;
export interface PassageEtape { etape: (typeof ETAPES)[number]; date: string | null }
export function frise(d: { creeLe: string | null; premierEnregistrement: string | null; soumisLe: string | null; vuLe: string | null; finaliseLe: string | null }): PassageEtape[] {
  const j = (x: string | null) => (x ? x.slice(0, 10) : null);
  return [
    { etape: "Brouillon", date: j(d.creeLe) }, { etape: "En cours", date: j(d.premierEnregistrement) }, { etape: "Soumis", date: j(d.soumisLe) },
    { etape: "Vu", date: j(d.vuLe) }, { etape: "Signé", date: j(d.finaliseLe) },
  ];
}

/** Pastilles communes au module (Brouillon gris, En cours orange, Soumis bleu, Signé vert) ; l'état est aussi dit en mots et en icône. */
export type PastilleStatut = "inactif" | "attention" | "information" | "succes";
export const PASTILLE_STATUT: Record<StatutEntretien, PastilleStatut> = {
  brouillon: "inactif", en_cours: "attention", soumis: "information", signe: "succes", non_realise_depart: "inactif", annule: "inactif",
};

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
// Évaluateur (RG-ENT-04, S-ENT-03) : calcul du valideur d'absence, jamais un freelance
// ---------------------------------------------------------------------------
const rhPossible = (p: PersonneAbs | undefined, jour: string, sauf: number): p is PersonneAbs =>
  !!p && p.profil === "RH_ADMIN" && estActifLe(p, jour) && p.typeContrat !== "Freelance" && p.id !== sauf && !JAMAIS_DELEGATAIRE.includes(p.id);

/**
 * Évaluateur de `p` : manager direct actif (MANAGER ou RH_ADMIN), sinon le premier au-dessus, sinon le RH_ADMIN désigné du service.
 * Un évaluateur freelance est REMPLACÉ par le RH_ADMIN désigné du service (revue de droits, ex. 1096 pour 1099).
 * Jamais la personne évaluée (D-031). Null si personne ne convient.
 */
export function evaluateurPour(p: PersonneAbs, personnes: ReadonlyMap<number, PersonneAbs>, jour: string): number | null {
  const v = calculerValideur(p, "CP", personnes, jour);
  const choisi = v.ids[0];
  if (choisi !== undefined && personnes.get(choisi)?.typeContrat !== "Freelance") return choisi;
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

/** RG-ENT-02 : population cible d'un filtre (utile aux écrans d'aperçu et aux tests ; la base refait le calcul). */
export function populationCible(personnes: Iterable<PersonneAbs>, type: "tous" | "service" | "contrat", valeur: string | null, jour: string): number[] {
  return [...personnes]
    .filter((p) => estActifLe(p, jour) && p.typeContrat !== "Freelance" && p.typeContrat !== "Stage")
    .filter((p) => type === "tous" || (type === "service" ? p.codeService === valeur : p.typeContrat === valeur))
    .map((p) => p.id)
    .sort((a, b) => a - b);
}

export const dateFr = (iso: string | null | undefined) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");

// ---------------------------------------------------------------------------
// Entretien de parcours « dû » (RG-ENT-27, E-06, CDC §8.1 ; C. trav. L6315-1, simplifié)
// ---------------------------------------------------------------------------
/** Périodicité de l'entretien de parcours, en années (paramètre unique, A2 : 4 ans du CDC, à confirmer sur Légifrance avant le jury). */
export const PERIODICITE_PARCOURS_ANS = 4;
/** Alerte dès ce nombre de mois d'ancienneté pour la 1re année (A3) ; échéance à 12 mois. */
export const ALERTE_PREMIERE_ANNEE_MOIS = 9;

export type MotifParcoursDu = "premiere_annee" | "quatre_ans" | "jamais_fait";
export interface ParcoursDu { motif: MotifParcoursDu; echeance: string; enRetard: boolean }

const ajouterMois = (iso: string, n: number): string => {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const dernier = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, dernier));
  return t.toISOString().slice(0, 10);
};

/**
 * RG-ENT-27 : une personne est « due » si, actif, ni freelance ni stagiaire (A5) :
 * - 1re année (A3) : aucun entretien de parcours signé, ancienneté ≥ 9 mois ; échéance embauche + 12 mois ; en retard au-delà ;
 * - sinon (A4) : dernier entretien de parcours signé il y a plus de 4 ans, ou aucun entretien signé et plus de 4 ans d'ancienneté.
 * Un entretien non signé ne compte pas comme fait (A6) ; l'exclusion des personnes déjà dans une campagne parcours ouverte est faite par l'appelant.
 */
export function parcoursDu(
  p: Pick<PersonneAbs, "dateEmbauche" | "dateFin" | "typeContrat">, dernierParcoursSigne: string | null, jour: string,
): ParcoursDu | null {
  if (!estActifLe(p, jour) || p.typeContrat === "Freelance" || p.typeContrat === "Stage") return null;
  if (dernierParcoursSigne === null && jour <= ajouterMois(p.dateEmbauche, 12 * PERIODICITE_PARCOURS_ANS)) {
    if (jour < ajouterMois(p.dateEmbauche, ALERTE_PREMIERE_ANNEE_MOIS)) return null;
    const echeance = ajouterMois(p.dateEmbauche, 12);
    return { motif: "premiere_annee", echeance, enRetard: jour > echeance };
  }
  const base = dernierParcoursSigne ?? p.dateEmbauche;
  const echeance = ajouterMois(base, 12 * PERIODICITE_PARCOURS_ANS);
  if (jour <= echeance) return null;
  return { motif: dernierParcoursSigne === null ? "jamais_fait" : "quatre_ans", echeance, enRetard: true };
}

// ---------------------------------------------------------------------------
// Souhaits d'évolution structurés (RG-ENT-39, E-01b)
// ---------------------------------------------------------------------------
export const TYPES_SOUHAIT = {
  monter_competences: "Rester et monter en compétences", evoluer_metier: "Évoluer dans mon métier", changer_metier: "Changer de métier",
  mobilite_geographique: "Mobilité géographique", responsabilites_manageriales: "Prendre des responsabilités managériales", me_former: "Me former sur un sujet",
} as const;
export const HORIZONS_SOUHAIT = { moins_1_an: "Moins d'1 an", "1_2_ans": "1 à 2 ans", "3_ans_et_plus": "3 ans et plus" } as const;
export type TypeSouhait = keyof typeof TYPES_SOUHAIT;
export type HorizonSouhait = keyof typeof HORIZONS_SOUHAIT;
export interface SouhaitsStructures { type: TypeSouhait | null; horizon: HorizonSouhait | null; poste: string; competences: string; commentaire: string }
/** Champs proposés selon le souhait choisi (affichage progressif, RG-ENT-48) : rien de plus tant qu'aucun souhait n'est choisi ; le poste visé seulement pour un changement ou une évolution de poste. Le commentaire libre reste toujours disponible. */
export function champsSouhaitVisibles(type: string): { horizon: boolean; poste: boolean; competences: boolean } {
  if (!(type in TYPES_SOUHAIT)) return { horizon: false, poste: false, competences: false };
  return {
    horizon: true,
    poste: type === "evoluer_metier" || type === "changer_metier" || type === "responsabilites_manageriales",
    competences: type !== "mobilite_geographique",
  };
}
/** Leviers de développement des compétences (GEPP, entreprise apprenante) proposés selon le souhait : pistes à discuter, jamais un engagement (RG-ENT-49). La formation n'est qu'un levier parmi d'autres. */
export const LEVIERS_SOUHAIT: Record<TypeSouhait, readonly string[]> = {
  monter_competences: ["Tutorat ou binôme avec un collègue expert", "Transfert de compétences sur un dossier réel", "Mission ou projet complémentaire", "Auto-formation (e-learning, lectures)"],
  evoluer_metier: ["Mission transverse ou projet hors de ton périmètre habituel", "Transfert de compétences avec un collègue du poste visé", "Mentorat par une personne plus expérimentée", "Formation ciblée"],
  changer_metier: ["Immersion de quelques jours dans l'équipe visée", "Mobilité temporaire ou échange de poste", "Bilan de compétences ou validation des acquis de l'expérience (VAE)", "Formation certifiante"],
  responsabilites_manageriales: ["Mentorat par un manager", "Coordination d'un projet ou d'une petite équipe", "Tutorat d'une personne qui arrive", "Formation au management"],
  mobilite_geographique: ["Immersion sur le site visé", "Mobilité temporaire", "Échange avec un collègue déjà sur place"],
  me_former: ["Formation interne ou externe", "Communauté de pratique ou partage entre pairs", "Auto-formation (e-learning)", "Participation à un événement ou un atelier"],
};
export function leviersPourSouhait(type: string): readonly string[] { return type in LEVIERS_SOUHAIT ? LEVIERS_SOUHAIT[type as TypeSouhait] : []; }
export const LIMITES_SOUHAIT = { poste: 100, competences: 300, commentaire: 1000 } as const;

/** Contrôle pur d'une saisie de souhaits : listes fermées, longueurs, poste dans la liste des postes de l'entreprise. Retourne la saisie nettoyée ou des messages par champ. */
export function validerSouhaits(brut: unknown, postes: readonly string[]): { ok: true; v: SouhaitsStructures } | { ok: false; champs: Record<string, string> } {
  const x = (typeof brut === "object" && brut ? brut : {}) as Record<string, unknown>;
  const champs: Record<string, string> = {};
  const txt = (k: string) => (typeof x[k] === "string" ? (x[k] as string).trim() : "");
  const type = txt("type");
  const horizon = txt("horizon");
  if (type && !(type in TYPES_SOUHAIT)) champs.type = "Choisis un souhait de la liste.";
  if (horizon && !(horizon in HORIZONS_SOUHAIT)) champs.horizon = "Choisis un horizon de la liste.";
  const poste = txt("poste");
  if (poste && !postes.includes(poste)) champs.poste = "Choisis un poste de la liste.";
  const competences = txt("competences");
  if (competences.length > LIMITES_SOUHAIT.competences) champs.competences = `Ton texte dépasse ${LIMITES_SOUHAIT.competences} caractères (il en compte ${competences.length}). Raccourcis-le.`;
  const commentaire = txt("commentaire");
  if (commentaire.length > LIMITES_SOUHAIT.commentaire) champs.commentaire = `Ton texte dépasse ${LIMITES_SOUHAIT.commentaire} caractères (il en compte ${commentaire.length}). Raccourcis-le.`;
  if (Object.keys(champs).length) return { ok: false, champs };
  return { ok: true, v: { type: (type || null) as TypeSouhait | null, horizon: (horizon || null) as HorizonSouhait | null, poste, competences, commentaire } };
}

// ---------------------------------------------------------------------------
// Objectifs mesurables et avancement (RG-ENT-40 à 43 ; E-02a, D-453)
// ---------------------------------------------------------------------------
export const MODES_MESURE = ["chiffre", "etapes", "qualitatif"] as const;
export type ModeMesure = (typeof MODES_MESURE)[number];
export const LIBELLE_MODE: Record<ModeMesure, string> = { chiffre: "Chiffré", etapes: "Par étapes", qualitatif: "Qualitatif" };
export const UNITES_MESURE = ["€", "%", "nombre", "jours"] as const;
export const SENS_MESURE = ["augmenter", "reduire"] as const;
export type SensMesure = (typeof SENS_MESURE)[number];
export const LIBELLE_SENS: Record<SensMesure, string> = { augmenter: "À atteindre ou dépasser", reduire: "À réduire" };
export const NIVEAUX_QUALITATIF = [0, 25, 50, 75, 100] as const;
export const LIMITES_MESURE = { etapesMin: 3, etapesMax: 5, intituleEtape: 100, valeurMax: 1_000_000_000, commentaire: 500 } as const;

export interface MesureSaisie { mode: ModeMesure; cible: number | null; unite: string | null; etapes: string[]; sens?: SensMesure; depart?: number | null }
export type ControleMesure = { ok: true } | { ok: false; code: "ENT_MESURE_MODE" | "ENT_MESURE_CIBLE" | "ENT_MESURE_UNITE" | "ENT_MESURE_ETAPES" | "ENT_MESURE_SENS" | "ENT_MESURE_DEPART" };

/** Mêmes contrôles que la base (ent_mesures_enregistrer) : cible > 0 et unité connue (chiffré) ; 3 à 5 étapes nommées (par étapes). */
export function validerMesure(m: MesureSaisie): ControleMesure {
  if (!(MODES_MESURE as readonly string[]).includes(m.mode)) return { ok: false, code: "ENT_MESURE_MODE" };
  if (m.mode === "chiffre") {
    if (m.cible === null || !Number.isFinite(m.cible) || m.cible <= 0 || m.cible > LIMITES_MESURE.valeurMax) return { ok: false, code: "ENT_MESURE_CIBLE" };
    if (!(UNITES_MESURE as readonly string[]).includes(m.unite ?? "")) return { ok: false, code: "ENT_MESURE_UNITE" };
    if (!(SENS_MESURE as readonly string[]).includes(m.sens ?? "augmenter")) return { ok: false, code: "ENT_MESURE_SENS" };
    // RG-ENT-45 : objectif à réduire = un point de départ strictement supérieur à la cible
    if (m.sens === "reduire" && (m.depart === null || m.depart === undefined || !Number.isFinite(m.depart) || m.depart <= m.cible || m.depart > LIMITES_MESURE.valeurMax)) return { ok: false, code: "ENT_MESURE_DEPART" };
  }
  if (m.mode === "etapes") {
    const e = m.etapes.map((x) => x.trim());
    if (e.length < LIMITES_MESURE.etapesMin || e.length > LIMITES_MESURE.etapesMax || e.some((x) => x.length < 1 || x.length > LIMITES_MESURE.intituleEtape)) return { ok: false, code: "ENT_MESURE_ETAPES" };
  }
  return { ok: true };
}

/** % d'avancement (RG-ENT-40) : réalisé ÷ cible (sans plafond), étapes faites ÷ prévues, ou niveau qualitatif. Arrondi à l'entier ; null si la donnée manque. */
export function pourcentAvancement(
  mode: ModeMesure, d: { cible?: number | null; realise?: number | null; faites?: number; total?: number; niveau?: number | null; sens?: SensMesure; depart?: number | null },
): number | null {
  if (mode === "chiffre" && d.sens === "reduire") {
    // RG-ENT-45 : (départ − réalisé) ÷ (départ − cible), borné à 0 en bas, sans plafond en haut
    return d.cible && d.cible > 0 && d.depart !== null && d.depart !== undefined && d.depart > d.cible && d.realise !== null && d.realise !== undefined && d.realise >= 0
      ? Math.max(0, Math.round(((d.depart - d.realise) * 100) / (d.depart - d.cible))) : null;
  }
  if (mode === "chiffre") return d.cible && d.cible > 0 && d.realise !== null && d.realise !== undefined && d.realise >= 0 ? Math.round((d.realise * 100) / d.cible) : null;
  if (mode === "etapes") return d.total && d.total > 0 ? Math.round(((d.faites ?? 0) * 100) / d.total) : null;
  return d.niveau !== null && d.niveau !== undefined && (NIVEAUX_QUALITATIF as readonly number[]).includes(d.niveau) ? d.niveau : null;
}

/** Objectif dépassé (RG-ENT-40) : seulement un objectif chiffré peut dépasser 100 %. */
export const objectifDepasse = (mode: ModeMesure, pct: number) => mode === "chiffre" && pct > 100;

/** Avancement moyen pondéré par les poids (RG-ENT-42) ; objectifs sans poids exclus ; null si aucun poids. */
export function avancementMoyenPondere(l: { pct: number; poids: number }[]): number | null {
  const p = l.filter((x) => x.poids > 0);
  const s = p.reduce((n, x) => n + x.poids, 0);
  return s > 0 ? Math.round(p.reduce((n, x) => n + x.pct * x.poids, 0) / s) : null;
}

/** Questions pour préparer son bilan (kit de préparation, RG-ENT-44) : fixes, non paramétrables. */
export const QUESTIONS_PREPARATION = [
  "Qu'est-ce qui a le mieux fonctionné cette année pour toi ?",
  "Quelles difficultés as-tu rencontrées, et qu'est-ce qui t'aurait aidé ?",
  "Quelles compétences as-tu développées, et lesquelles voudrais-tu développer ?",
  "Qu'aimerais-tu faire dans les prochaines années, dans ton poste ou ailleurs dans l'entreprise ?",
] as const;

/** Alerte de retard (RG-ENT-42) : échéance dans les 30 jours ou dépassée, avancement validé sous 50 %, objectif ni atteint ni non atteint. Seuils fixes. */
export function objectifAlerte(o: { echeance: string | null; pct: number; statut: StatutObjectif }, jour: string): boolean {
  if (!o.echeance || o.pct >= 50 || o.statut === "atteint" || o.statut === "non_atteint") return false;
  const limite = new Date(`${jour}T00:00:00Z`); limite.setUTCDate(limite.getUTCDate() + 30);
  return o.echeance <= limite.toISOString().slice(0, 10);
}

export interface AvancementSaisi { realise: number | null; etapesFaites: number[]; niveau: number | null; commentaire: string }
export type ControleAvancement = { ok: true } | { ok: false; code: "ENT_AVANCEMENT_REALISE" | "ENT_AVANCEMENT_ETAPES" | "ENT_AVANCEMENT_NIVEAU" | "ENT_AVANCEMENT_COMMENTAIRE" | "ENT_TEXTE_LONG" };

/** Contrôle d'une mise à jour d'avancement avant l'appel à la base (RG-ENT-40, 41). */
export function validerAvancement(mode: ModeMesure, nbEtapes: number, s: AvancementSaisi): ControleAvancement {
  if (s.commentaire.length > LIMITES_MESURE.commentaire) return { ok: false, code: "ENT_TEXTE_LONG" };
  if (mode === "chiffre" && (s.realise === null || !Number.isFinite(s.realise) || s.realise < 0 || s.realise > LIMITES_MESURE.valeurMax)) return { ok: false, code: "ENT_AVANCEMENT_REALISE" };
  if (mode === "etapes" && (new Set(s.etapesFaites).size !== s.etapesFaites.length || s.etapesFaites.some((n) => !Number.isInteger(n) || n < 1 || n > nbEtapes))) return { ok: false, code: "ENT_AVANCEMENT_ETAPES" };
  if (mode === "qualitatif") {
    if (s.niveau === null || !(NIVEAUX_QUALITATIF as readonly number[]).includes(s.niveau)) return { ok: false, code: "ENT_AVANCEMENT_NIVEAU" };
    if (!s.commentaire.trim()) return { ok: false, code: "ENT_AVANCEMENT_COMMENTAIRE" };
  }
  return { ok: true };
}
