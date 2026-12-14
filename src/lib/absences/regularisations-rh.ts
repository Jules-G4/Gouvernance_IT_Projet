/**
 * Régularisations saisies par le RH (RG-GTA-186, retour de Marie-Lou du 14/12/2026, version légère choisie par Elsa) : FONCTIONS PURES.
 * Catalogue de 4 familles (compte épargne-temps, temps de travail et forfait en jours, heures complémentaires et supplémentaires,
 * indemnités et représentation syndicale). Une régularisation est un ENREGISTREMENT TRACÉ (type, date d'effet, valeur éventuelle, motif obligatoire) :
 * l'application ne calcule ni solde d'épargne, ni majoration, ni élément de paie (D-186 maintenu). Les règles de fond relèvent de l'agent RH.
 */
import { estDateIso } from "./calendrier";

export type UniteRegularisation = "jours" | "heures" | "aucune";
export type FamilleRegularisation = "cet" | "temps" | "heures" | "indemnites";

export interface TypeRegularisation { code: string; libelle: string; famille: FamilleRegularisation; unite: UniteRegularisation; aide: string }

export const FAMILLES_REGULARISATION: readonly { code: FamilleRegularisation; libelle: string }[] = [
  { code: "cet", libelle: "Compte épargne-temps" },
  { code: "temps", libelle: "Temps de travail et forfait en jours" },
  { code: "heures", libelle: "Heures complémentaires et supplémentaires" },
  { code: "indemnites", libelle: "Indemnités, avantages et représentation syndicale" },
];

const t = (code: string, libelle: string, famille: FamilleRegularisation, unite: UniteRegularisation, aide: string): TypeRegularisation => ({ code, libelle, famille, unite, aide });

export const TYPES_REGULARISATION: readonly TypeRegularisation[] = [
  // Compte épargne-temps
  t("CET_INTENTION", "Déclaration d'une intention d'épargne", "cet", "jours", "Enregistrer le souhait de la personne d'épargner des jours."),
  t("CET_REPOS_SUPPL", "Épargne de repos supplémentaires", "cet", "jours", "Affecter des jours de repos supplémentaires, lorsque le dispositif le permet."),
  t("CET_ASTREINTE", "Épargne de repos compensateurs d'astreinte", "cet", "jours", "Affecter des repos compensateurs liés aux astreintes."),
  t("CET_FERIES", "Épargne de jours fériés", "cet", "jours", "Affecter les droits éligibles liés aux jours fériés."),
  t("CET_MEDAILLE", "Épargne de congés pour médaille", "cet", "jours", "Affecter les congés liés à une médaille, s'ils existent et sont éligibles."),
  t("CET_MONETISATION", "Monétisation du compte épargne-temps", "cet", "jours", "Convertir en rémunération les jours épargnés éligibles."),
  t("CET_LIQUIDATION", "Liquidation du compte épargne-temps", "cet", "jours", "Solder les droits dans les situations prévues par le dispositif applicable."),
  // Temps de travail et forfait en jours
  t("TPS_DEPASSEMENT_AMPLITUDE", "Autorisation exceptionnelle de dépassement de l'amplitude journalière", "temps", "heures", "Une journée, uniquement lorsqu'une dérogation est permise ; les autres limites restent applicables. À valider avec l'agent RH."),
  t("TPS_SURCROIT_FORFAIT", "Surcroît de travail d'un salarié au forfait en jours", "temps", "aucune", "Enregistrer un signalement de surcharge ; le responsable est alerté."),
  t("TPS_DEPASSEMENT_FORFAIT", "Autorisation de dépassement du nombre de jours du forfait", "temps", "jours", "Jours supplémentaires autorisés dans le cadre d'un accord formalisé."),
  t("TPS_DEROG_ALTERNANT_DEBUT", "Activation d'une dérogation à la durée du travail d'un alternant mineur", "temps", "aucune", "Lorsque les conditions applicables sont réunies."),
  t("TPS_DEROG_ALTERNANT_FIN", "Fin d'une dérogation à la durée du travail d'un alternant mineur", "temps", "aucune", "Met fin à la dérogation précédemment enregistrée."),
  t("TPS_AMPLITUDE_SANITAIRE_DEBUT", "Amplitude dérogatoire en établissement sanitaire et social", "temps", "aucune", "Lorsque les règles applicables le permettent."),
  t("TPS_AMPLITUDE_SANITAIRE_FIN", "Fin d'une amplitude dérogatoire en établissement sanitaire et social", "temps", "aucune", "Rétablit l'amplitude de référence."),
  t("TPS_REPOS_JOURNALIER", "Mise à jour du repos journalier", "temps", "heures", "Corriger le décompte du repos journalier."),
  t("TPS_TEMPS_EFFECTIF", "Mise à jour du temps de travail effectif", "temps", "heures", "Ajouter ou soustraire une durée, sans intervention sur les données de badgeage."),
  t("TPS_JOURS_TRAVAILLES", "Mise à jour du nombre de jours travaillés", "temps", "jours", "Corriger le nombre de jours travaillés, indépendamment des primes."),
  t("TPS_REPORT_PAUSE", "Mise à jour du report de pause", "temps", "heures", "Lorsqu'un tel dispositif existe et est autorisé."),
  // Heures complémentaires et supplémentaires (salariés à temps partiel pour les complémentaires)
  t("HC_REALISEES", "Heures complémentaires réalisées", "heures", "heures", "Ajouter ou soustraire des heures sur une journée (temps partiel)."),
  t("HC_MAJ10", "Heures complémentaires majorées de 10 %", "heures", "heures", "Corriger le nombre d'heures soumises à la majoration."),
  t("HC_MAJ25", "Heures complémentaires majorées de 25 %", "heures", "heures", "Corriger le nombre d'heures soumises à la majoration."),
  t("HC_MAJ10_PAYER", "Heures complémentaires majorées de 10 % à payer", "heures", "heures", "Corriger les heures à transmettre à la paie."),
  t("HC_MAJ25_PAYER", "Heures complémentaires majorées de 25 % à payer", "heures", "heures", "Corriger les heures à transmettre à la paie."),
  t("HS_NP_BASE", "Heures supplémentaires non programmées au taux de base", "heures", "heures", "Ajouter ou soustraire dans le dispositif applicable."),
  t("HS_NP_25", "Heures supplémentaires non programmées majorées de 25 %", "heures", "heures", "Ajouter ou soustraire."),
  t("HS_NP_50", "Heures supplémentaires non programmées majorées de 50 %", "heures", "heures", "Ajouter ou soustraire (150 % du taux de base)."),
  t("HS_P_BASE", "Heures supplémentaires programmées au taux de base", "heures", "heures", "Ajouter ou soustraire dans le dispositif applicable."),
  t("HS_P_25", "Heures supplémentaires programmées majorées de 25 %", "heures", "heures", "Ajouter ou soustraire."),
  t("HS_P_50", "Heures supplémentaires programmées majorées de 50 %", "heures", "heures", "Ajouter ou soustraire (150 % du taux de base)."),
  // Indemnités, avantages et représentation syndicale
  t("IND_PAIEMENT_FERIES", "Paiement des droits liés aux jours fériés", "indemnites", "jours", "Demande de paiement, lorsque la monétisation est prévue."),
  t("IND_ANNULATION_TITRE_RESTO", "Annulation d'un titre-restaurant", "indemnites", "aucune", "Supprimer un titre attribué pour une journée sans éligibilité."),
  t("IND_ASTREINTE_INIT", "Initialisation du décompte d'une période d'astreinte", "indemnites", "jours", "Corriger le décompte servant aux éléments transmis à la paie."),
  t("IND_ALLOCATION_NUIT", "Mise à jour de l'allocation de nuit", "indemnites", "heures", "Corriger le décompte de l'allocation de nuit."),
  t("IND_DEFENSEUR_DEBUT", "Désignation d'un défenseur syndical", "indemnites", "aucune", "Enregistrer la désignation ; le suivi des droits relève du RH."),
  t("IND_DEFENSEUR_FIN", "Fin de la désignation d'un défenseur syndical", "indemnites", "aucune", "Enregistrer la fin de la désignation."),
];

export const typeRegularisation = (code: unknown): TypeRegularisation | undefined => TYPES_REGULARISATION.find((x) => x.code === code);

export const MAX_MOTIF_REGULARISATION = 255;
/** Valeur maximale acceptée (garde-fou de saisie, pas une règle de fond). */
export const MAX_VALEUR_REGULARISATION = 366;

export interface EntreeRegularisationRh { code: unknown; dateEffet: unknown; valeur: unknown; motif: unknown }
export type ResultatRegularisationRh =
  | { ok: true; code: string; dateEffet: string; valeur: number | null; unite: UniteRegularisation; motif: string }
  | { ok: false; message: string };

/** Contrôles de saisie : type du catalogue, date valide, valeur numérique (sauf unité « aucune »), motif obligatoire de 255 caractères au plus. */
export function controlerRegularisationRh(e: EntreeRegularisationRh): ResultatRegularisationRh {
  const type = typeRegularisation(e.code);
  if (!type) return { ok: false, message: "Choisis le type de régularisation." };
  const dateEffet = typeof e.dateEffet === "string" ? e.dateEffet : "";
  if (!estDateIso(dateEffet)) return { ok: false, message: "Indique la date d'effet." };
  const motif = typeof e.motif === "string" ? e.motif.trim() : "";
  if (motif === "") return { ok: false, message: "Le motif est obligatoire : il reste dans la trace de la régularisation." };
  if (motif.length > MAX_MOTIF_REGULARISATION) return { ok: false, message: `Le motif dépasse ${MAX_MOTIF_REGULARISATION} caractères.` };
  let valeur: number | null = null;
  if (type.unite !== "aucune") {
    const n = typeof e.valeur === "number" ? e.valeur : typeof e.valeur === "string" ? Number(e.valeur.replace(",", ".")) : NaN;
    if (!Number.isFinite(n) || n === 0 || Math.abs(n) > MAX_VALEUR_REGULARISATION) return { ok: false, message: `Indique une valeur en ${type.unite} (positive pour ajouter, négative pour retirer).` };
    valeur = Math.round(n * 100) / 100;
  }
  return { ok: true, code: type.code, dateEffet, valeur, unite: type.unite, motif };
}
