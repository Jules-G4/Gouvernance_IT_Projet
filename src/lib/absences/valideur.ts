/**
 * Valideur unique, RH_ADMIN désigné par code service, délégation, droit de voir une demande : FONCTIONS PURES.
 * Tests : tests/absences-valideur.test.ts (sur les cas réels du fichier fictif).
 *
 * Règles : RG-GTA-72 (valideur unique, recalculé à chaque affichage et chaque action), RG-GTA-73 (table fixe, D-051),
 * RG-GTA-74 (auto-validation interdite, D-031), RG-GTA-80 (délégation), RG-GTA-81 (valideur jamais figé),
 * RG-GTA-61 (Maladie : RH désigné, jamais le manager), QA-12 et QR-24 (repli, 1015 exclu), QA-16 (manager COLLABORATEUR : on remonte).
 */
import type { DateIso } from "./calendrier";
import { circuitRh, type TypeAbsence } from "./regles";

export type ProfilAbs = "RH_ADMIN" | "MANAGER" | "COLLABORATEUR";

/** Ce qu'il faut savoir d'une personne pour décider qui valide : aucune donnée sensible (ni salaire, ni naissance, ni solde). */
export interface PersonneAbs {
  id: number;
  idManager: number | null;
  profil: ProfilAbs;
  dateEmbauche: DateIso;
  dateFin: DateIso | null;
  codeService: string;
  typeContrat: string;
}

/** Table « code service → RH_ADMIN désigné » (RG-GTA-73, D-051). FIXE : la modifier = une décision puis une évolution. */
export const RH_DESIGNES: Readonly<Record<string, number>> = {
  DIR: 1014,
  IT: 1093,
  MKT: 1093,
  RH: 1091,
  COMPTA: 1091,
  JUR: 1091,
  LOG: 1091,
  VENTES: 1095,
  ACHAT: 1095,
};

/** 1015 (freelance RH_ADMIN) n'est jamais désigné, délégataire ni dans le repli (D-033, QR-24). */
export const JAMAIS_DELEGATAIRE: readonly number[] = [1015];

export const estActifLe = (p: Pick<PersonneAbs, "dateEmbauche" | "dateFin">, jour: DateIso) =>
  p.dateEmbauche <= jour && (p.dateFin === null || p.dateFin >= jour);

const estRhAdminActif = (p: PersonneAbs | undefined, jour: DateIso): p is PersonneAbs =>
  p !== undefined && p.profil === "RH_ADMIN" && estActifLe(p, jour);

export type ViaValideur = "manager" | "designe" | "repli" | "aucun";

export interface Valideur {
  /** Personnes qui peuvent traiter la demande (une seule, sauf repli). */
  ids: number[];
  via: ViaValideur;
  /** RH_ADMIN désigné pour le code service du demandeur (même s'il n'est plus actif : sert à la bannière du repli). */
  designe: number;
}

/**
 * Valideur de la demande d'un collaborateur C (RG-GTA-72) :
 *  - Maladie : toujours le RH_ADMIN désigné du code service de C (RG-GTA-61) ;
 *  - sinon : le manager direct s'il est actif et MANAGER ou RH_ADMIN, sinon on remonte (en traversant les inactifs et les COLLABORATEUR) jusqu'au premier
 *    valideur possible ; avec `sansRemontee` (RG-GTA-225), on ne remonte pas : le RH désigné ;
 *  - sinon (pas de manager, chaîne sans valideur, manager absent de la base) : le RH_ADMIN désigné ;
 *  - repli : si le désigné n'est plus RH_ADMIN actif, tout RH_ADMIN actif autre que le demandeur, sauf 1015 (QA-12, QR-24).
 * Le valideur n'est JAMAIS le demandeur (RG-GTA-74).
 */
/** Manager de la fiche s'il peut décider ce jour-là (actif, MANAGER ou RH_ADMIN, différent de la personne) ; sinon null : la demande, la feuille ou le signalement va au RH. */
export function managerDirectActif(demandeur: PersonneAbs, personnes: ReadonlyMap<number, PersonneAbs>, jour: DateIso): number | null {
  if (demandeur.idManager === null || demandeur.idManager === demandeur.id) return null;
  const m = personnes.get(demandeur.idManager);
  return m && estActifLe(m, jour) && (m.profil === "MANAGER" || m.profil === "RH_ADMIN") ? m.id : null;
}

/** RG-GTA-225 : le manager de la fiche existe mais n'est plus actif ce jour-là (la demande est alors chez le RH, qui doit le savoir). */
export function managerInactif(p: PersonneAbs, personnes: ReadonlyMap<number, PersonneAbs>, jour: DateIso): boolean {
  if (p.idManager === null) return false;
  const m = personnes.get(p.idManager);
  return Boolean(m) && !estActifLe(m!, jour);
}

export function calculerValideur(
  demandeur: PersonneAbs,
  type: TypeAbsence,
  personnes: ReadonlyMap<number, PersonneAbs>,
  jour: DateIso,
  /** RG-GTA-225 : true = pas de remontée au-dessus du manager de la fiche (demandes d'absence, feuilles, signalements). */
  sansRemontee = false,
): Valideur {
  const designe = RH_DESIGNES[demandeur.codeService] ?? 0;
  const parDesigne = (): Valideur => {
    const d = personnes.get(designe);
    if (designe !== 0 && designe !== demandeur.id && !JAMAIS_DELEGATAIRE.includes(designe) && estRhAdminActif(d, jour)) {
      return { ids: [designe], via: "designe", designe };
    }
    const repli = [...personnes.values()]
      .filter((p) => estRhAdminActif(p, jour) && p.id !== demandeur.id && !JAMAIS_DELEGATAIRE.includes(p.id))
      .map((p) => p.id)
      .sort((a, b) => a - b);
    return repli.length > 0 ? { ids: repli, via: "repli", designe } : { ids: [], via: "aucun", designe };
  };

  if (circuitRh(type)) return parDesigne();

  if (sansRemontee) {
    // RG-GTA-225 (D-713, retour de Marie-Lou du 29/12) : un seul manager, celui de la fiche. S'il est inactif, absent de la base ou n'est ni MANAGER ni RH_ADMIN,
    // la demande va au RH désigné : on ne remonte plus la hiérarchie. (Réservé au routage des demandes, feuilles et signalements ; les équipes du tableau
    // de bord et les évaluateurs des entretiens gardent la remontée de RG-GTA-72.)
    const direct = managerDirectActif(demandeur, personnes, jour);
    if (direct !== null) return { ids: [direct], via: "manager", designe };
    return parDesigne();
  }
  const vus = new Set<number>([demandeur.id]);
  let idM = demandeur.idManager;
  while (idM !== null && !vus.has(idM)) {
    vus.add(idM);
    const m = personnes.get(idM);
    if (!m) break; // manager absent de la base (ligne rejetée ou en incohérence) : on s'arrête
    if (estActifLe(m, jour) && (m.profil === "MANAGER" || m.profil === "RH_ADMIN")) {
      return { ids: [m.id], via: "manager", designe };
    }
    idM = m.idManager;
  }
  return parDesigne();
}

// ---------------------------------------------------------------------------
// Délégation (RG-GTA-80)
// ---------------------------------------------------------------------------

export interface DelegationAbs {
  id: string;
  idDelegant: number;
  idDelegataire: number;
  dateDebut: DateIso;
  dateFin: DateIso;
  revoqueeLe: string | null;
}

/** Délégation en vigueur le jour J : non révoquée, dates incluses (elle s'arrête le soir de la date de fin). */
export const delegationEnCours = (d: DelegationAbs, jour: DateIso) => d.revoqueeLe === null && d.dateDebut <= jour && jour <= d.dateFin;

export type DroitTraitement =
  | { droit: "valideur" }
  /** Agit pour le compte du délégant `pour`, délégation `delegation`. */
  | { droit: "delegataire"; pour: number; delegation: string }
  | { droit: "aucun"; raison: "propre_demande" | "pas_valideur" };

/**
 * La personne peut-elle traiter cette demande (valider, prendre en compte, refuser) ?
 * Ordre : sa propre demande est refusée d'abord (RG-GTA-74), puis valideur, puis délégataire.
 * Le délégataire est relu à CHAQUE action : actif, RH_ADMIN, pas 1015, pas le demandeur (RG-GTA-80 point 5).
 * Une délégation ne vaut que si le délégant est lui-même un valideur de la demande (donc RH_ADMIN actif).
 */
export function droitDeTraiter(
  personneId: number,
  demandeurId: number,
  valideur: Valideur,
  delegations: readonly DelegationAbs[],
  personnes: ReadonlyMap<number, PersonneAbs>,
  jour: DateIso,
): DroitTraitement {
  if (personneId === demandeurId) return { droit: "aucun", raison: "propre_demande" };
  if (valideur.ids.includes(personneId)) return { droit: "valideur" };
  const moi = personnes.get(personneId);
  if (estRhAdminActif(moi, jour) && !JAMAIS_DELEGATAIRE.includes(personneId)) {
    const d = delegations.find(
      (x) => x.idDelegataire === personneId && delegationEnCours(x, jour) && valideur.ids.includes(x.idDelegant) && x.idDelegant !== demandeurId,
    );
    if (d) return { droit: "delegataire", pour: d.idDelegant, delegation: d.id };
  }
  return { droit: "aucun", raison: "pas_valideur" };
}

/** Délégataires possibles pour un désigné : RH_ADMIN actifs, ni lui-même, ni 1015 (RG-GTA-80 point 2, QA-11). */
export function delegatairesPossibles(delegantId: number, personnes: ReadonlyMap<number, PersonneAbs>, jour: DateIso): number[] {
  return [...personnes.values()]
    .filter((p) => estRhAdminActif(p, jour) && p.id !== delegantId && !JAMAIS_DELEGATAIRE.includes(p.id))
    .map((p) => p.id)
    .sort((a, b) => a - b);
}

/** Seul un RH_ADMIN actif présent dans la table fixe (RG-GTA-73) peut créer une délégation, pour lui-même. */
export function estDesigne(personneId: number): boolean {
  return Object.values(RH_DESIGNES).includes(personneId);
}

/** Codes service dont la personne est le RH_ADMIN désigné (pour l'écran de délégation). */
export const servicesDe = (personneId: number): string[] => Object.entries(RH_DESIGNES).filter(([, id]) => id === personneId).map(([s]) => s);

// ---------------------------------------------------------------------------
// Droit de voir une demande (RG-GTA-86, QR-23)
// ---------------------------------------------------------------------------

/**
 * Qui peut LIRE le détail d'une demande envoyée : le demandeur, son valideur, un délégataire en cours, un RH_ADMIN actif.
 * Un manager de la ligne qui n'est pas le valideur (1094 pour 1004) ne la voit pas : refus neutre, sans dire si elle existe.
 * Un brouillon n'est lisible que par son auteur, pas même par un RH_ADMIN (RG-GTA-65).
 */
export function peutLireDemande(
  personneId: number,
  profil: ProfilAbs,
  actif: boolean,
  demandeurId: number,
  statut: string,
  valideur: Valideur,
  delegations: readonly DelegationAbs[],
  personnes: ReadonlyMap<number, PersonneAbs>,
  jour: DateIso,
): boolean {
  if (!actif) return false;
  if (personneId === demandeurId) return true;
  if (statut === "brouillon") return false;
  if (profil === "RH_ADMIN") return true;
  if (valideur.ids.includes(personneId)) return true;
  return droitDeTraiter(personneId, demandeurId, valideur, delegations, personnes, jour).droit === "delegataire";
}
