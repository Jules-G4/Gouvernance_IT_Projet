/**
 * Contrôles de saisie et soldes : FONCTIONS PURES, partagées par le serveur (qui décide) et l'écran (aperçu).
 * Tests : tests/absences-regles.test.ts.
 *
 * Règles : RG-GTA-59 (5 types), RG-GTA-60 (types selon le contrat), RG-GTA-64 (indisponibilité du freelance),
 * RG-GTA-65 (ordre des contrôles), RG-GTA-66 (période du contrat), RG-GTA-67 (passé), RG-GTA-68 (chevauchement),
 * RG-GTA-69 (solde prévisionnel), RG-GTA-70 (commentaire), RG-GTA-75 (solde à la validation), RG-GTA-79 (recrédit).
 * Rien ici ne lit une valeur envoyée par le navigateur sans la contrôler.
 */
import { ajouterJours, calculerDuree, dansBornes, ecartJours, estDateIso, estJourOuvre, seChevauchent, type DateIso, type Periode } from "./calendrier";
import { LIBELLES_STATUTS, M, type CodeErreurSaisie } from "./messages";

export type TypeAbsence =
  | "CP" | "RTT" | "Maladie" | "ANR" | "Autre"
  // RG-GTA-163 (D-150) : dix types supplémentaires, sans déduction de solde
  | "ACCIDENT_TRAVAIL" | "NAISSANCE_ADOPTION" | "PATERNITE" | "EVENEMENT_FAMILIAL" | "PROCHE_AIDANT"
  | "DEUIL_ENFANT" | "JOURNEE_ECOLE" | "REVISION" | "RESERVE" | "HEURES_SYNDICALES"
  // RG-GTA-176 (D-186) : télétravail, double accord (manager puis RH), aucun solde touché
  | "TELETRAVAIL"
  // RG-GTA-179 (D-187) : six types « situations particulières », sans solde ; paternité supplémentaire → PATERNITE, délai de route → NAISSANCE_ADOPTION
  | "CONGE_PATHOLOGIQUE" | "MECENAT" | "ASSOCIATION" | "CONGE_EXCEPTIONNEL" | "INSTANCES_REPRESENTATIVES" | "DELEGATION"
  // RG-GTA-184 (retour Marie-Lou 14/12) : demande spéciale quand le solde de CP est insuffisant ; aucun solde touché, le valideur apprécie
  | "CONGE_N1";

/**
 * Circuit « RH » (RG-GTA-61, D-168) : Maladie et Accident du travail ou de trajet sont PRIS EN COMPTE par le RH désigné, jamais refusés
 * (le contrat est suspendu de plein droit), jamais envoyés au manager, sans commentaire libre, déclarables après coup.
 * Les champs et la pièce jointe de l'ARRÊT (RG-GTA-165, 166) ne concernent que la Maladie.
 */
export const circuitRh = (t: TypeAbsence | "" | null | undefined): boolean =>
  t === "Maladie" || t === "ACCIDENT_TRAVAIL" || t === "CONGE_PATHOLOGIQUE"; // RG-GTA-179 : le congé pathologique est lui aussi médical, jamais refusé

/** Onglet « Courants » (RG-GTA-180) : très peu de choix, les motifs de tous les jours. */
export const TYPES_FREQUENTS: readonly TypeAbsence[] = ["CP", "RTT", "Maladie", "TELETRAVAIL", "ANR"];
/** Onglet « Situations particulières » (RG-GTA-180) : les situations rares, regroupées par famille métier. */
export const FAMILLES_PARTICULIERES: readonly { code: string; libelle: string; types: readonly TypeAbsence[] }[] = [
  { code: "conges", libelle: "Congés", types: ["CONGE_N1"] },
  { code: "famille", libelle: "Famille", types: ["NAISSANCE_ADOPTION", "PATERNITE", "EVENEMENT_FAMILIAL", "PROCHE_AIDANT", "DEUIL_ENFANT", "CONGE_PATHOLOGIQUE"] },
  { code: "sante", libelle: "Santé et accident", types: ["ACCIDENT_TRAVAIL"] },
  { code: "engagement", libelle: "Engagement", types: ["RESERVE", "MECENAT", "ASSOCIATION", "CONGE_EXCEPTIONNEL"] },
  { code: "representation", libelle: "Représentation du personnel", types: ["HEURES_SYNDICALES", "INSTANCES_REPRESENTATIVES", "DELEGATION"] },
  { code: "alternance", libelle: "Alternance", types: ["JOURNEE_ECOLE", "REVISION"] },
];
/** Tous les types de l'onglet « Situations particulières », à plat. */
export const TYPES_AUTRES_MOTIFS: readonly TypeAbsence[] = FAMILLES_PARTICULIERES.flatMap((f) => f.types);
/** Réservés au contrat Alternance (RG-GTA-163). */
export const TYPES_ALTERNANTS: readonly TypeAbsence[] = ["JOURNEE_ECOLE", "REVISION"];
export const TYPES: readonly TypeAbsence[] = [...TYPES_FREQUENTS, ...TYPES_AUTRES_MOTIFS, "Autre"];
export const estType = (v: unknown): v is TypeAbsence => typeof v === "string" && (TYPES as readonly string[]).includes(v);

export type StatutDemande = "brouillon" | "en_attente" | "validee" | "refusee" | "annulee";
export type TypeContrat = "CDI" | "CDD" | "Alternance" | "Stage" | "Freelance";

/** Seuls CP et RTT touchent un solde, et seulement à la validation (RG-GTA-59, 75). */
export const typeDeduitSolde = (t: TypeAbsence): "cp" | "rtt" | null => (t === "CP" ? "cp" : t === "RTT" ? "rtt" : null);

/**
 * Types proposés selon le contrat (RG-GTA-60) : freelance et stage → « Autre » seulement (D-019, D-021).
 * Retour de recette GTA du 01/12/2026 : « Autre » n'est plus proposé aux salariés (CDI, CDD, alternance). Les types
 * s'affichent par fréquence d'usage (RG-GTA-162) ; Journée école et Congé révision sont réservés à l'Alternance (RG-GTA-163).
 */
export function typesAutorises(contrat: TypeContrat | string): TypeAbsence[] {
  if (contrat === "Freelance") return ["Autre"];
  if (contrat === "Stage") return ["TELETRAVAIL", "Autre"]; // le télétravail est ouvert à tous les contrats sauf freelance (RG-GTA-176)
  return [...TYPES_FREQUENTS, ...TYPES_AUTRES_MOTIFS.filter((t) => contrat === "Alternance" || !TYPES_ALTERNANTS.includes(t))];
}
export const libelleContrat = (contrat: string) => (contrat === "Stage" ? "stagiaire" : "freelance");
/** Indisponibilité déclarée (RG-GTA-64) : freelance + « Autre » → directement « Validée », sans valideur. */
export const estIndisponibilite = (contrat: string, type: TypeAbsence) => contrat === "Freelance" && type === "Autre";

export const MAX_COMMENTAIRE = 255;

/** Les trois champs de l'arrêt maladie (RG-GTA-165) : donnée de santé, lue de la personne et du RH seulement. */
export interface ArretMaladie {
  /** null : pas encore répondu (brouillon). */
  prolongation: boolean | null;
  /** AAAA-MM-JJ, ou "" tant que non renseignée. */
  dateEffet: string;
  sortieAutorisee: boolean | null;
}

/** Les champs de l'arrêt ne sont conservés que pour une Maladie (contrainte en base) ; sinon null. */
export const arretRetenu = (type: TypeAbsence | "" | null, arret: ArretMaladie | null | undefined): ArretMaladie | null =>
  type === "Maladie" && arret ? arret : null;

export interface EntreeDemande {
  /** Seulement pour une Maladie (RG-GTA-165). */
  arret?: ArretMaladie | null;
  type: TypeAbsence | "" | null;
  debut: string;
  fin: string;
  debutApresMidi: boolean;
  finAMidi: boolean;
  commentaire: string;
}

/** Une autre absence déjà enregistrée du même collaborateur (statut « En attente » ou « Validée » seulement). */
export interface AbsenceExistante extends Periode {
  statut: "en_attente" | "validee";
  type: TypeAbsence;
  duree: number;
}

export interface ContexteControle {
  typeContrat: TypeContrat | string;
  dateEmbauche: DateIso;
  dateFinContrat: DateIso | null;
  /** Date du jour à Paris (horloge du serveur). */
  aujourdhui: DateIso;
  existantes: readonly AbsenceExistante[];
  /** Soldes actuels ; null = non applicable (freelance, stagiaire). */
  soldes: { cp: number | null; rtt: number | null };
}

export interface Alerte {
  type: "CP" | "RTT";
  /** Solde prévisionnel = solde actuel − durées des autres demandes « En attente » du même type (RG-GTA-69). */
  soldePrevisionnel: number;
  duree: number;
}

/** Plafond de la réserve dépassé (RG-GTA-174) : année civile et total de jours ouvrés (demande comprise). Non bloquant. */
export interface AlerteReserve { annee: number; total: number }

export type ResultatControle =
  | { ok: false; code: CodeErreurSaisie; message: string }
  | { ok: true; duree: number; alerte: Alerte | null; soldePrevisionnel: number | null; alerteReserve?: AlerteReserve | null };

const erreur = (code: CodeErreurSaisie, message: string): ResultatControle => ({ ok: false, code, message });

/** Solde prévisionnel d'un type (RG-GTA-69) : solde − somme des autres demandes « En attente » du même type. */
export function soldePrevisionnel(solde: number, existantes: readonly AbsenceExistante[], type: "CP" | "RTT"): number {
  const attente = existantes.filter((e) => e.statut === "en_attente" && e.type === type).reduce((s, e) => s + e.duree, 0);
  return Math.round((solde - attente) * 10) / 10;
}

export const periodeDe = (e: Pick<EntreeDemande, "debut" | "fin" | "debutApresMidi" | "finAMidi">): Periode => ({
  debut: e.debut, fin: e.fin, debutApresMidi: e.debutApresMidi, finAMidi: e.finAMidi,
});

/**
 * Contrôles BLOQUANTS d'un envoi, dans l'ordre de RG-GTA-65 ; on renvoie le premier message rencontré.
 * (a) champs obligatoires ; (b) fin ≥ début ; (c) bornes 2026-2027 ; (d) type autorisé ; (e) période du contrat ;
 * (f) passé ; (g) durée > 0 ; (h) chevauchement. Puis le solde prévisionnel, BLOQUANT (RG-GTA-184).
 * Le commentaire (255 caractères) est contrôlé juste après les champs obligatoires.
 */
export function controlerEnvoi(e: EntreeDemande, c: ContexteControle): ResultatControle {
  // (a) champs obligatoires
  if (!e.type) return erreur("type_manquant", M.typeManquant);
  if (!estDateIso(e.debut) || !estDateIso(e.fin)) return erreur("date_manquante", M.dateManquante);
  if (!estType(e.type)) return erreur("type_inconnu", M.typeInconnu);
  const type: TypeAbsence = e.type;
  if (e.commentaire.length > MAX_COMMENTAIRE) return erreur("commentaire_long", M.commentaireLong(e.commentaire.length));
  // RG-GTA-165 : trois champs obligatoires pour une Maladie
  if (type === "Maladie") {
    const a = e.arret;
    if (!a || a.prolongation === null) return erreur("arret_prolongation_manquante", M.arretProlongationManquante);
    if (!estDateIso(a.dateEffet)) return erreur("arret_date_effet_manquante", M.arretDateEffetManquante);
    if (a.sortieAutorisee === null) return erreur("arret_sortie_manquante", M.arretSortieManquante);
    if (a.dateEffet > e.debut) return erreur("arret_date_effet_apres_debut", M.arretDateEffetApresDebut);
  }
  // (b) fin ≥ début
  if (e.fin < e.debut) return erreur("fin_avant_debut", M.finAvantDebut);
  if (e.debut === e.fin && e.debutApresMidi && e.finAMidi) return erreur("demi_journee", M.demiJournee);
  // (c) bornes
  if (!dansBornes(e.debut) || !dansBornes(e.fin)) return erreur("hors_bornes", M.horsBornes);
  // (d) type autorisé pour le contrat
  if (!typesAutorises(c.typeContrat).includes(type)) return erreur("type_interdit", M.typeInterdit(libelleContrat(c.typeContrat)));
  // (e) période du contrat
  if (e.debut < c.dateEmbauche) return erreur("hors_contrat", M.horsContrat("debut", c.dateEmbauche));
  if (c.dateFinContrat && e.fin > c.dateFinContrat) return erreur("hors_contrat", M.horsContrat("fin", c.dateFinContrat));
  // (f) passé : interdit sauf Maladie (RG-GTA-67)
  if (!circuitRh(type) && e.debut < c.aujourdhui) return erreur("passe", M.passe);
  // (g) durée > 0
  const periode = periodeDe(e);
  const duree = calculerDuree(periode);
  if (duree <= 0) return erreur("aucun_jour_ouvre", M.aucunJourOuvre);
  // (h) chevauchement avec une absence « En attente » ou « Validée »
  const conflit = c.existantes.find((x) => seChevauchent(periode, x));
  if (conflit) return erreur("chevauchement", M.chevauchement(conflit.debut, conflit.fin, LIBELLES_STATUTS[conflit.statut]));

  // Télétravail (RG-GTA-176) : ancienneté de 3 mois puis plafond de 25 jours par trimestre civil, bloquants
  if (type === "TELETRAVAIL") {
    const eligible = dateEligibiliteTeletravail(c.dateEmbauche);
    if (e.debut < eligible) return erreur("teletravail_anciennete", M.teletravailAnciennete(eligible));
    const depasse = depassementTeletravail(e, c.existantes);
    if (depasse) return erreur("teletravail_quota", M.teletravailQuota(depasse.deja, depasse.trimestre, depasse.annee));
  }
  // Alerte de la réserve, non bloquante (RG-GTA-174)
  const alerteReserve = type === "RESERVE" ? alerteReserveCumul(e, c.existantes) : null;
  // Solde (CP et RTT seulement) : BLOQUANT dès la saisie (RG-GTA-184, retour Marie-Lou du 14/12/2026 ; remplace l'alerte de RG-GTA-69).
  // Le solde prévisionnel tient compte des demandes déjà En attente du même type. Un brouillon n'est pas contrôlé.
  const sType = typeDeduitSolde(type);
  if (sType) {
    const solde = sType === "cp" ? c.soldes.cp : c.soldes.rtt;
    if (solde !== null) {
      const prev = soldePrevisionnel(solde, c.existantes, type as "CP" | "RTT");
      if (duree > prev) return erreur("solde_insuffisant", M.soldeInsuffisantSaisie(type, prev, duree));
      return { ok: true, duree, soldePrevisionnel: prev, alerte: null, alerteReserve };
    }
  }
  return { ok: true, duree, alerte: null, soldePrevisionnel: null, alerteReserve };
}

/** Texte de commentaire retenu : jamais pour le circuit RH (Maladie QR-26, accident du travail D-168), espaces de bord retirés, vide → null. */
export function commentaireRetenu(type: TypeAbsence, commentaire: string): string | null {
  if (circuitRh(type)) return null;
  const t = commentaire.trim();
  return t === "" ? null : t;
}

// ---------------------------------------------------------------------------
// Décisions
// ---------------------------------------------------------------------------

/** Résultat du contrôle de solde à la validation (RG-GTA-75 point 3, option A de QA-04) : jamais de solde négatif. */
export function soldeSuffisantPourValider(solde: number | null, duree: number): boolean {
  return solde !== null && duree <= solde;
}

/** Solde après une validation : 13,4 − 3 = 10,4 (arrondi au dixième, jamais d'erreur de virgule flottante). */
export const soldeApresDeduction = (solde: number, duree: number): number => Math.round((solde - duree) * 10) / 10;
/** Recrédit exact de la durée décomptée à la validation (RG-GTA-79), jamais d'une durée recalculée. */
export const soldeApresRecredit = (solde: number, dureeDecomptee: number): number => Math.round((solde + dureeDecomptee) * 10) / 10;

/** Annulation par l'auteur d'une absence validée : seulement si le début est STRICTEMENT après aujourd'hui (RG-GTA-77). */
export const auteurPeutAnnulerValidee = (debut: DateIso, aujourdhui: DateIso) => debut > aujourdhui;

/** Un manager ne voit une absence d'un membre de sa ligne qu'une fois « Validée », avec son type (RG-GTA-85 modifiée, D-151). */
export const estVisibleDansVueDePartage = (statut: StatutDemande) => statut === "validee";

/** Historique : demandes dont la date de fin est ≥ aujourd'hui − 12 mois, plus toutes les demandes à venir (RG-GTA-84). */
export function dansHistorique12Mois(fin: DateIso, aujourdhui: DateIso): boolean {
  const [a, m, j] = aujourdhui.split("-").map(Number);
  const limite = new Date(Date.UTC(a - 1, m - 1, j));
  // 29/02 → 28/02 de l'année précédente si besoin : on retombe sur le dernier jour du mois
  if (limite.getUTCMonth() !== m - 1) limite.setUTCDate(0);
  return fin >= limite.toISOString().slice(0, 10);
}

/** Délai (en jours) au bout duquel une demande non traitée déclenche une relance au manager (retour de recette GTA du 01/12/2026). */
export const DELAI_RELANCE_JOURS = 7;

/** Vrai si la plus ancienne demande en attente a été envoyée il y a 7 jours ou plus. Fonction pure : `aujourdhui` vient du serveur. */
export function relanceManagerDue(plusAncienneLe: DateIso | null, aujourdhui: DateIso): boolean {
  if (!plusAncienneLe || !estDateIso(plusAncienneLe) || !estDateIso(aujourdhui)) return false;
  const ecart = (Date.parse(`${aujourdhui}T00:00:00Z`) - Date.parse(`${plusAncienneLe}T00:00:00Z`)) / 86_400_000;
  return ecart >= DELAI_RELANCE_JOURS;
}

// ---------------------------------------------------------------------------
// Pièce jointe de l'arrêt maladie (RG-GTA-166, D-151)
// ---------------------------------------------------------------------------

/** Taille maximale du fichier d'arrêt : 5 Mo (hypothèse de QGR-14, à confirmer). */
export const TAILLE_MAX_ARRET = 5 * 1024 * 1024;
/** Délai de dépôt et de vérification d'un arrêt : 48 heures (RG-GTA-166, à confirmer par l'agent RH, QGR-08). */
export const DELAI_ARRET_HEURES = 48;

export type ControleFichierArret = "ok" | "extension" | "vide" | "taille" | "contenu";

/** PDF, JPEG ou PNG : extension ET contenu (premiers octets) ; 5 Mo au plus ; jamais vide. Le type MIME vient du contenu, jamais du navigateur. */
export function controlerFichierArret(nom: string, octets: Uint8Array): { code: ControleFichierArret; mime: "application/pdf" | "image/jpeg" | "image/png" | null } {
  const ext = /\.(pdf|jpe?g|png)$/i.exec(nom)?.[1]?.toLowerCase();
  if (!ext) return { code: "extension", mime: null };
  if (octets.length === 0) return { code: "vide", mime: null };
  if (octets.length > TAILLE_MAX_ARRET) return { code: "taille", mime: null };
  const t = (n: number) => Array.from(octets.slice(0, n));
  const pdf = String.fromCharCode(...octets.slice(0, 5)) === "%PDF-";
  const png = t(4).join() === "137,80,78,71";
  const jpeg = t(3).join() === "255,216,255";
  if (ext === "pdf") return pdf ? { code: "ok", mime: "application/pdf" } : { code: "contenu", mime: null };
  if (ext === "png") return png ? { code: "ok", mime: "image/png" } : { code: "contenu", mime: null };
  return jpeg ? { code: "ok", mime: "image/jpeg" } : { code: "contenu", mime: null };
}

/** Vrai si l'arrêt est « à vérifier » : envoyé depuis 48 heures ou plus et pas encore vérifié par le RH. `maintenant` : horloge du serveur. */
export function arretAVerifier(d: { envoyeeLe: string | null; verifieLe: string | null }, maintenant: Date): boolean {
  if (!d.envoyeeLe || d.verifieLe) return false;
  const ecartH = (maintenant.getTime() - new Date(d.envoyeeLe).getTime()) / 3_600_000;
  return Number.isFinite(ecartH) && ecartH >= DELAI_ARRET_HEURES;
}

// ---------------------------------------------------------------------------
// Régularisation d'une absence passée par le RH (RG-GTA-167, D-150)
// ---------------------------------------------------------------------------

/** Ancienneté maximale d'une régularisation, en années. HYPOTHÈSE (QGR-09) : à confirmer par l'agente RH ; une seule valeur à changer ici. */
export const ANNEES_RETROACTIVITE_RH = 2;

export interface EntreeRegularisation {
  type: TypeAbsence | "" | null;
  debut: string;
  fin: string;
  debutApresMidi: boolean;
  finAMidi: boolean;
  motif: string;
}

/** Date il y a `n` années (AAAA-MM-JJ) ; le 29 février devient le 28 février. */
export function ilYAnnees(d: DateIso, n: number): DateIso {
  const [a, m, j] = d.split("-").map(Number);
  const x = new Date(Date.UTC(a - n, m - 1, j));
  if (x.getUTCMonth() !== m - 1) x.setUTCDate(0); // 29/02 → 28/02
  return x.toISOString().slice(0, 10);
}

/** Types qu'un RH peut régulariser pour ce contrat : ceux de la personne, sans la Maladie (son arrêt, son circuit). */
export const typesRegularisables = (contrat: TypeContrat | string): TypeAbsence[] => typesAutorises(contrat).filter((t) => !circuitRh(t));

/**
 * Contrôles d'une régularisation, dans l'ordre : champs, motif, dates, type, contrat, passé, ancienneté, durée, chevauchement, solde.
 * Fonction PURE, partagée par le serveur (qui décide) et la fenêtre (aperçu). Le RH n'a pas de limite de « passé » pour la Maladie : elle n'est pas concernée.
 */
export function controlerRegularisation(e: EntreeRegularisation, c: ContexteControle): ResultatControle {
  if (!e.type) return erreur("type_manquant", M.typeManquant);
  if (!estDateIso(e.debut) || !estDateIso(e.fin)) return erreur("date_manquante", M.dateManquante);
  if (!estType(e.type)) return erreur("type_inconnu", M.typeInconnu);
  const type: TypeAbsence = e.type;
  const motif = e.motif.trim();
  if (motif.length < 5) return erreur("regul_motif_manquant", M.regulMotifManquant);
  if (motif.length > MAX_COMMENTAIRE) return erreur("commentaire_long", M.commentaireLong(motif.length));
  if (e.fin < e.debut) return erreur("fin_avant_debut", M.finAvantDebut);
  if (e.debut === e.fin && e.debutApresMidi && e.finAMidi) return erreur("demi_journee", M.demiJournee);
  if (!dansBornes(e.debut) || !dansBornes(e.fin)) return erreur("hors_bornes", M.horsBornes);
  if (circuitRh(type)) return erreur("regul_type_interdit", M.regulTypeInterdit);
  if (!typesAutorises(c.typeContrat).includes(type)) return erreur("type_interdit", M.typeInterdit(libelleContrat(c.typeContrat)));
  if (e.debut < c.dateEmbauche) return erreur("hors_contrat", M.horsContrat("debut", c.dateEmbauche));
  if (c.dateFinContrat && e.fin > c.dateFinContrat) return erreur("hors_contrat", M.horsContrat("fin", c.dateFinContrat));
  if (e.debut >= c.aujourdhui || e.fin > c.aujourdhui) return erreur("regul_pas_passe", M.regulPasPasse);
  if (e.debut < ilYAnnees(c.aujourdhui, ANNEES_RETROACTIVITE_RH)) return erreur("regul_trop_ancienne", M.regulTropAncienne(ANNEES_RETROACTIVITE_RH));
  const periode = periodeDe(e);
  const duree = calculerDuree(periode);
  if (duree <= 0) return erreur("aucun_jour_ouvre", M.aucunJourOuvre);
  const conflit = c.existantes.find((x) => seChevauchent(periode, x));
  if (conflit) return erreur("chevauchement", M.chevauchement(conflit.debut, conflit.fin, LIBELLES_STATUTS[conflit.statut]));
  const sType = typeDeduitSolde(type);
  if (sType) {
    const solde = sType === "cp" ? c.soldes.cp : c.soldes.rtt;
    if (solde === null || duree > solde) return erreur("solde_insuffisant" as CodeErreurSaisie, M.regulSoldeInsuffisant(sType.toUpperCase(), solde ?? 0));
  }
  return { ok: true, duree, alerte: null, soldePrevisionnel: null };
}

// ---------------------------------------------------------------------------
// Arrêt de plus de 184 jours : anomalie (règle décidée par l'équipe le 01/12/2026, D-168)
// ---------------------------------------------------------------------------

/** Durée continue d'arrêt maladie au-delà de laquelle un signalement « anomalie » est fait au RH (jours calendaires). Choix de l'entreprise (aucune règle légale à 184 jours). */
export const PLAFOND_ARRET_JOURS = 184;

/**
 * Jours calendaires de la chaîne CONTINUE d'arrêts qui contient `cible` : des demandes Maladie dont chacune commence au plus tard le lendemain
 * de la fin de la précédente forment un seul arrêt (prolongations). Fonction pure : le serveur lui donne les périodes de la même personne.
 */
export function joursArretContinu(periodes: readonly { debut: DateIso; fin: DateIso }[], cible: { debut: DateIso; fin: DateIso }): number {
  const tri = [...periodes].sort((x, y) => x.debut.localeCompare(y.debut));
  const chaines: { debut: DateIso; fin: DateIso }[] = [];
  for (const p of tri) {
    const derniere = chaines[chaines.length - 1];
    if (derniere && p.debut <= ajouterJours(derniere.fin, 1)) {
      if (p.fin > derniere.fin) derniere.fin = p.fin;
    } else chaines.push({ debut: p.debut, fin: p.fin });
  }
  const c = chaines.find((x) => cible.debut >= x.debut && cible.fin <= x.fin);
  return c ? ecartJours(c.debut, c.fin) + 1 : 0;
}

export const arretEnAnomalie = (jours: number): boolean => jours > PLAFOND_ARRET_JOURS;

// ---------------------------------------------------------------------------
// Conservation des arrêts maladie (RG-GTA-169, D-169)
// ---------------------------------------------------------------------------

/** Années de conservation du fichier d'arrêt et de ses trois champs APRÈS le départ du collaborateur. Proposition de l'équipe ; le reste du dossier suit la même durée. */
export const ANNEES_CONSERVATION_ARRET_APRES_DEPART = 2;

/** Dernier jour de conservation : le 2e anniversaire du départ (le 29 février devient le 28). */
export const dernierJourConservationArret = (dateFinContrat: DateIso): DateIso => ilYAnnees(dateFinContrat, -ANNEES_CONSERVATION_ARRET_APRES_DEPART);

/** Vrai si l'arrêt doit être supprimé : le collaborateur a une date de départ ET le jour dépasse son 2e anniversaire. Sans date de fin : jamais. */
export const arretAPurger = (dateFinContrat: DateIso | null, aujourdhui: DateIso): boolean =>
  dateFinContrat !== null && estDateIso(dateFinContrat) && aujourdhui > dernierJourConservationArret(dateFinContrat);

// ---------------------------------------------------------------------------
// Télétravail : ancienneté de 3 mois et plafond de 25 jours par trimestre civil (RG-GTA-176, accord collectif de l'entreprise, D-186)
// ---------------------------------------------------------------------------

export const ANCIENNETE_TELETRAVAIL_MOIS = 3;
export const PLAFOND_TELETRAVAIL_TRIMESTRE = 25;

/** Jours ouvrés d'une période qui tombent dans la fenêtre [du, au] (les demi-journées ne comptent que si le bord de la période est conservé). */
export function joursOuvresDansFenetre(p: Periode, du: DateIso, au: DateIso): number {
  if (p.fin < du || p.debut > au) return 0;
  const debut = p.debut < du ? du : p.debut;
  const fin = p.fin > au ? au : p.fin;
  return calculerDuree({ debut, fin, debutApresMidi: debut === p.debut ? p.debutApresMidi : false, finAMidi: fin === p.fin ? p.finAMidi : false });
}

/** Date + n mois ; le 31 devient le dernier jour du mois d'arrivée (30/11 + 3 mois = 28/02). */
export function ajouterMois(d: DateIso, n: number): DateIso {
  const [a, m, j] = d.split("-").map(Number);
  const x = new Date(Date.UTC(a, m - 1 + n, 1));
  const dernier = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate();
  x.setUTCDate(Math.min(j, dernier));
  return x.toISOString().slice(0, 10);
}

/** Premier jour de télétravail possible : la date anniversaire du 3e mois d'ancienneté (jour compris). */
export const dateEligibiliteTeletravail = (dateEmbauche: DateIso): DateIso => ajouterMois(dateEmbauche, ANCIENNETE_TELETRAVAIL_MOIS);

/** Trimestre civil (janvier-mars, avril-juin, juillet-septembre, octobre-décembre) qui contient la date. */
export function trimestreDe(d: DateIso): { annee: number; numero: number; debut: DateIso; fin: DateIso } {
  const annee = Number(d.slice(0, 4)), mois = Number(d.slice(5, 7));
  const numero = Math.floor((mois - 1) / 3) + 1;
  const m1 = (numero - 1) * 3 + 1;
  const p = (n: number) => String(n).padStart(2, "0");
  const fin = new Date(Date.UTC(annee, m1 + 2, 0)).getUTCDate();
  return { annee, numero, debut: `${annee}-${p(m1)}-01`, fin: `${annee}-${p(m1 + 2)}-${p(fin)}` };
}

/** Premier trimestre où, demande comprise, les jours ouvrés de télétravail (En attente et Validée) dépassent 25 ; sinon null. */
export function depassementTeletravail(e: Periode, existantes: readonly AbsenceExistante[]): { annee: number; trimestre: number; deja: number } | null {
  let t = trimestreDe(e.debut);
  for (;;) {
    const nouveau = joursOuvresDansFenetre(e, t.debut, t.fin);
    if (nouveau > 0) {
      const deja = Math.round(existantes.filter((x) => x.type === "TELETRAVAIL").reduce((n, x) => n + joursOuvresDansFenetre(x, t.debut, t.fin), 0) * 10) / 10;
      if (deja + nouveau > PLAFOND_TELETRAVAIL_TRIMESTRE) return { annee: t.annee, trimestre: t.numero, deja };
    }
    if (t.fin >= e.fin) return null;
    t = trimestreDe(ajouterJours(t.fin, 1));
  }
}

// ---------------------------------------------------------------------------
// Réserve : plafond de 10 jours ouvrés par année civile (RG-GTA-174, demande de l'équipe du 02/12/2026)
// ---------------------------------------------------------------------------

/** Jours ouvrés par année civile au-delà desquels l'accord de l'employeur est nécessaire (réserve opérationnelle, loi n° 2023-703 : à confirmer pour police et sapeurs-pompiers). */
export const PLAFOND_RESERVE_JOURS = 10;

/** Jours ouvrés d'une période qui tombent dans l'année civile `annee` (les demi-journées ne comptent que si le bord de la période est conservé). */
export function joursOuvresDansAnnee(p: Periode, annee: number): number {
  const debutAnnee = `${annee}-01-01`, finAnnee = `${annee}-12-31`;
  if (p.fin < debutAnnee || p.debut > finAnnee) return 0;
  const debut = p.debut < debutAnnee ? debutAnnee : p.debut;
  const fin = p.fin > finAnnee ? finAnnee : p.fin;
  return calculerDuree({ debut, fin, debutApresMidi: debut === p.debut ? p.debutApresMidi : false, finAMidi: fin === p.fin ? p.finAMidi : false });
}

/** Alerte si, demande comprise, le total de Réserve (En attente et Validée) dépasse 10 jours ouvrés dans une année civile ; sinon null. */
export function alerteReserveCumul(e: Periode, existantes: readonly AbsenceExistante[]): AlerteReserve | null {
  const annees = new Set([Number(e.debut.slice(0, 4)), Number(e.fin.slice(0, 4))]);
  for (const annee of [...annees].sort()) {
    const nouveau = joursOuvresDansAnnee(e, annee);
    if (nouveau <= 0) continue;
    const deja = existantes.filter((x) => x.type === "RESERVE").reduce((n, x) => n + joursOuvresDansAnnee(x, annee), 0);
    const total = Math.round((deja + nouveau) * 10) / 10;
    if (total > PLAFOND_RESERVE_JOURS) return { annee, total };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Paternité non accolée à la naissance : anomalie (RG-GTA-175)
// ---------------------------------------------------------------------------

/** Premier jour ouvré qui suit `d` (week-ends et jours fériés ignorés). */
export function jourOuvreSuivant(d: DateIso): DateIso {
  let j = ajouterJours(d, 1);
  while (!estJourOuvre(j)) j = ajouterJours(j, 1);
  return j;
}

/**
 * La PREMIÈRE demande de paternité d'une personne est « accolée » si elle commence le premier jour ouvré qui suit la fin d'une demande de naissance ou d'adoption.
 * `demandes` : les périodes En attente et Validée de la MÊME personne, types PATERNITE et NAISSANCE_ADOPTION. Retourne l'id de la paternité non accolée, ou null.
 */
export function paterniteNonAccolee(demandes: readonly { id: string; type: TypeAbsence; debut: DateIso; fin: DateIso }[]): string | null {
  const paternites = demandes.filter((d) => d.type === "PATERNITE").sort((a, b) => a.debut.localeCompare(b.debut));
  if (paternites.length === 0) return null;
  const premiere = paternites[0];
  const naissances = demandes.filter((d) => d.type === "NAISSANCE_ADOPTION");
  const accolee = naissances.some((n) => jourOuvreSuivant(n.fin) === premiere.debut || n.fin === ajouterJours(premiere.debut, -1));
  return accolee ? null : premiere.id;
}

// ---------------------------------------------------------------------------
// Relance du valideur : demande « En attente » depuis plus d'une semaine (RG-GTA-183, retour de recette GTA du 14/12/2026)
// ---------------------------------------------------------------------------
/** Délai (jours calendaires) au bout duquel une demande non traitée relance le valideur. Paramètre d'entreprise, à valider avec l'agent RH. */
export const DELAI_RELANCE_VALIDEUR_JOURS = 7;

/** Vrai si la demande a été envoyée il y a DELAI jours ou plus (date de Paris, jours calendaires). `envoyeeLe` : horodatage ISO ; absent : pas de relance. */
export function relanceValideurDue(envoyeeLe: string | null | undefined, aujourdhui: DateIso, delai: number = DELAI_RELANCE_VALIDEUR_JOURS): boolean {
  if (!envoyeeLe) return false;
  const jour = envoyeeLe.slice(0, 10);
  return estDateIso(jour) && ecartJours(jour as DateIso, aujourdhui) >= delai;
}
