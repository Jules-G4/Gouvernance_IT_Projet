/**
 * Services serveur des absences : saisie, annulation, décisions, délégation, consultation.
 *
 * Ces fonctions ne connaissent ni Next.js ni Supabase : l'accès aux données est injecté (adaptateurs.ts), ce qui les
 * rend testables avec le fichier fictif (tests/absences-services.test.ts).
 *
 * ORDRE DES CONTRÔLES (PA-01 à PA-08, D-049), toujours AVANT de lire ou d'écrire une demande :
 *   1. la personne est connectée, ACTIVE, et son rôle vient de la base (fourni par lireSession, jamais du navigateur) ;
 *   2. la structure de l'organisation est chargée (identifiants, managers, profils, dates : aucune donnée sensible) ;
 *   3. le valideur est RECALCULÉ à chaque affichage et à chaque action (RG-GTA-72, 81) ;
 *   4. le droit de la personne sur la demande est décidé ; sinon refus NEUTRE, sans dire si la demande existe (QR-23) ;
 *   5. seulement ensuite, lecture ou écriture. Statut, solde et trace changent EN UNE SEULE opération en base (PA-07).
 * Le navigateur n'envoie que ses choix : type, dates, demi-journées, commentaire, et pour une décision la demande, l'action
 * et le motif. Demandeur, durée, valideur, statut, soldes, auteur et date viennent toujours du serveur (PA-04).
 * D-151 : le manager reçoit le TYPE de l'absence d'un membre de sa ligne (plus « Absent(e) », PA-05 modifiée), jamais le commentaire, le motif ni la pièce jointe.
 */
import { ajouterJours, calculerDuree, dansBornes, DATE_MAX, estDateIso, type DateIso, type Periode } from "./calendrier";
import { controlerRegularisationRh } from "./regularisations-rh";
import { MAX_COMMENTAIRE, relanceValideurDue, alerteReserveCumul, paterniteNonAccolee, arretEnAnomalie, circuitRh, joursArretContinu, controlerRegularisation, arretAVerifier, arretRetenu, auteurPeutAnnulerValidee, controlerFichierArret, commentaireRetenu, controlerEnvoi, dansHistorique12Mois, estIndisponibilite, estType, soldePrevisionnel, typeDeduitSolde, typesAutorises, type AbsenceExistante, type AlerteReserve, type ArretMaladie, type ContexteControle, type StatutDemande, type TypeAbsence } from "./regles";
import { M, MOTIFS_REFUS, libelleVuePartagee, type MotifRefus } from "./messages";
import {
  calculerValideur, managerInactif, delegationEnCours, delegatairesPossibles, droitDeTraiter, estActifLe, estDesigne, JAMAIS_DELEGATAIRE,
  servicesDe, type DelegationAbs, type PersonneAbs, type ProfilAbs, type Valideur,
} from "./valideur";

// ---------------------------------------------------------------------------
// Données (accès injecté)
// ---------------------------------------------------------------------------

/** Une demande telle que lue en base. Le commentaire n'est lu que pour les personnes qui ont le droit de le voir. */
export interface DemandeLigne {
  id: string;
  idCollaborateur: number;
  type: TypeAbsence;
  debut: DateIso;
  fin: DateIso;
  debutApresMidi: boolean;
  finAMidi: boolean;
  statut: StatutDemande;
  duree: number | null;
  dureeDecomptee: number | null;
  commentaire: string | null;
  indisponibilite: boolean;
  motifRefus: string | null;
  commentaireRefus: string | null;
  motifAnnulation: string | null;
  annulationOrigine: "auteur" | "rh" | "systeme" | null;
  decidePar: number | null;
  decidePourCompteDe: number | null;
  decideLe: string | null;
  creeLe: string;
  envoyeeLe: string | null;
  /** Personnes qui ont été valideurs au moment de l'envoi (sert au message « Tu n'es plus le valideur », RG-GTA-81). */
  valideursConnus: number[];
  /** RG-GTA-177 : date du premier accord (manager) d'un télétravail ; null tant qu'il manque. */
  accordManagerLe?: string | null;
}

export interface Identite {
  id: number;
  nom: string;
  prenom: string;
  poste: string;
}

export interface EntreeBrouillon {
  type: TypeAbsence;
  debut: DateIso;
  fin: DateIso;
  debutApresMidi: boolean;
  finAMidi: boolean;
  commentaire: string | null;
  /** Trois champs de l'arrêt (RG-GTA-165), seulement pour une Maladie. */
  arret?: ArretMaladie | null;
}

export interface LigneJournal {
  id: number;
  creeLe: string;
  evenement: string;
  auteurLibelle: string;
  ancienStatut: string | null;
  nouveauStatut: string | null;
  duree: number | null;
  dureeDecomptee: number | null;
  soldeType: "cp" | "rtt" | null;
  soldeAvant: number | null;
  soldeApres: number | null;
  motif: string | null;
  pourCompteDe: number | null;
  delegationId: string | null;
  detail: string | null;
}

export interface LigneRegularisationRh { id: string; idCollaborateur: number; code: string; dateEffet: string; valeur: number | null; unite: string; motif: string; auteurLibelle: string; creeLe: string }

export type ResultatRpc = { ok: true; [k: string]: unknown } | { ok: false; code: string; [k: string]: unknown };

export interface DepotAbsences {
  /** Structure de l'organisation : aucune donnée sensible (ni salaire, ni naissance, ni solde). */
  personnes(): Promise<PersonneAbs[]>;
  identites(ids: number[]): Promise<Identite[]>;
  soldes(id: number): Promise<{ cp: number | null; rtt: number | null; cpN1?: number }>;
  /** Soldes de plusieurs personnes en une seule lecture (tableau de bord : moyenne et alertes, jamais renvoyés individuellement). */
  soldesDe(ids: number[]): Promise<Map<number, { cp: number | null; rtt: number | null }>>;
  demandesDe(idCollaborateur: number): Promise<DemandeLigne[]>;
  demande(id: string): Promise<DemandeLigne | null>;
  demandesEnAttente(): Promise<DemandeLigne[]>;
  /** Absences « Validée » de ces personnes (null = tout le monde) qui touchent la fenêtre [du, au]. */
  valideesDans(ids: number[] | null, du: DateIso, au: DateIso): Promise<DemandeLigne[]>;
  /** Liste et export « Demandes d'absence » : demandes de ces statuts (jamais Brouillon) dont la fin est >= finApres ; ids null = tout le monde. Au plus 5 001 lignes (le moteur refuse au-delà de 5 000). */
  demandesPourExport(a: { finApres: DateIso; ids: number[] | null; statuts: StatutDemande[] }): Promise<DemandeLigne[]>;
  decisionsDe(idAuteur: number): Promise<DemandeLigne[]>;
  delegations(): Promise<DelegationAbs[]>;
  journalDe(idDemande: string): Promise<LigneJournal[]>;
  /** Champs de l'arrêt maladie d'une demande (RG-GTA-165) : à ne lire que pour la personne elle-même ou le RH (donnée de santé). */
  arretDe(idDemande: string): Promise<ArretMaladie | null>;
  /** Pièce jointe de l'arrêt (RG-GTA-166) : métadonnées seulement, jamais le contenu. À ne lire que pour la personne ou le RH. */
  arretFichierDe(idDemande: string): Promise<{ nom: string | null; deposeLe: string | null; verifieLe: string | null } | null>;
  /** Dépose (ou remplace) le fichier dans l'espace privé ; l'ancien est supprimé. */
  deposerArret(a: { idDemande: string; nom: string; octets: Uint8Array; mime: string }): Promise<boolean>;
  /** Adresse signée de 60 secondes, créée par le serveur après contrôle du droit ; jamais enregistrée. */
  adresseArret(idDemande: string): Promise<string | null>;
  verifierArret(idDemande: string, idRh: number): Promise<boolean>;
  /** Périodes des demandes de paternité et de naissance ou adoption En attente ou Validée de tout le monde (RG-GTA-175) : identifiants et dates seulement. */
  periodesPaternite(): Promise<{ id: string; idCollaborateur: number; type: TypeAbsence; debut: DateIso; fin: DateIso }[]>;
  /** Périodes des demandes Maladie En attente ou Validée de tout le monde (règle des 184 jours) : identifiants et dates seulement. */
  arretsMaladie(): Promise<{ id: string; idCollaborateur: number; debut: DateIso; fin: DateIso }[]>;
  /** Demandes Maladie dont l'arrêt n'est pas vérifié (statut En attente ou Validée) : identifiants seulement. */
  arretsNonVerifies(): Promise<{ id: string; idCollaborateur: number; envoyeeLe: string | null }[]>;
  enregistrerBrouillon(idCollaborateur: number, e: EntreeBrouillon, idBrouillon: string | null): Promise<{ ok: true; id: string } | { ok: false }>;
  supprimerBrouillon(idCollaborateur: number, id: string): Promise<boolean>;
  envoyer(a: {
    idCollaborateur: number; auteurLibelle: string; entree: EntreeBrouillon; duree: number; statut: "en_attente" | "validee";
    idBrouillon: string | null; valideurs: number[];
  }): Promise<ResultatRpc>;
  /** Régularisation d'une absence passée par un RH (RG-GTA-167) : absence validée + solde déduit + trace, en une opération. */
  regulariser(a: {
    idCollaborateur: number; auteur: number; auteurLibelle: string; type: TypeAbsence; debut: DateIso; fin: DateIso;
    debutApresMidi: boolean; finAMidi: boolean; duree: number; motif: string;
  }): Promise<ResultatRpc>;
  /** RG-GTA-177 : premier accord (manager) d'un télétravail : enregistré sur la demande SANS la valider. */
  accorderTeletravail(a: { id: string; auteur: number; auteurLibelle: string; pourCompte: number | null; delegation: string | null }): Promise<ResultatRpc>;
  decider(a: {
    id: string; auteur: number; auteurLibelle: string; action: "valider" | "prendre_en_compte" | "refuser"; duree: number;
    motif: string | null; commentaire: string | null; pourCompte: number | null; delegation: string | null;
  }): Promise<ResultatRpc>;
  annuler(a: { id: string; auteur: number; auteurLibelle: string; origine: "auteur" | "rh" | "systeme"; motif: string | null }): Promise<ResultatRpc>;
  creerDelegation(a: { delegant: number; delegataire: number; debut: DateIso; fin: DateIso; auteurLibelle: string }): Promise<ResultatRpc>;
  revoquerDelegation(a: { id: string; auteur: number; auteurLibelle: string }): Promise<ResultatRpc>;
  /** RG-GTA-186 : enregistre une régularisation RH (table dédiée, aucun solde touché). */
  enregistrerRegularisationRh(a: { idCollaborateur: number; code: string; dateEffet: DateIso; valeur: number | null; unite: string; motif: string; auteur: number; auteurLibelle: string }): Promise<{ id: string }>;
  /** RG-GTA-186 : les dernières régularisations enregistrées (toutes personnes), plus récentes d'abord. */
  regularisationsRh(limite: number): Promise<LigneRegularisationRh[]>;
  /** Trace d'une tentative refusée : jamais de commentaire ni de valeur libre. */
  tracer(auteur: number, auteurLibelle: string, idDemande: string | null, raison: string): Promise<void>;
}

export interface ContexteAbs {
  moi: { id: number; profil: ProfilAbs; prenom: string; nom: string };
  /** Vue active relue côté serveur (RG-GTA-98) : « collaborateur » ne donne que ses propres absences. */
  vue: "rh" | "manager" | "collaborateur";
  /** AAAA-MM-JJ, date du jour à Paris (D-014). */
  dateRef: DateIso;
  /** Horloge du serveur (ISO), injectable pour les tests : sert au délai de 48 h des arrêts (RG-GTA-166). */
  maintenant?: string;
  depot: DepotAbsences;
}

/** Refus neutre : même réponse quelle que soit la raison (demande inexistante ou hors droits). */
export type Refus = { statut: "refuse" };
/** Refus métier avec un message à afficher (la personne a le droit de connaître la raison). */
export type Echec = { statut: "echec"; code: string; message: string };

const refuse: Refus = { statut: "refuse" };
const echec = (code: string, message: string): Echec => ({ statut: "echec", code, message });
const libelleAuteur = (c: ContexteAbs) => `${c.moi.prenom} ${c.moi.nom} (${c.moi.id})`;
const dateHeureFr = (iso: string) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  );
  return `${p.day}/${p.month}/${p.year} à ${p.hour}:${p.minute}`;
};
const nom = (i: Identite | undefined) => (i ? `${i.prenom} ${i.nom}` : "");

/** On pose, brouillonne et envoie ses congés depuis la vue Collaborateur seulement (RG-GTA-65 point 6, RG-GTA-98 point 6 ; D-077). */
const peutPoser = (c: ContexteAbs) => c.vue === "collaborateur";

/** Seuls les rôles MANAGER et RH_ADMIN, hors vue collaborateur, traitent des demandes (RG-GTA-98). */
const peutValider = (c: ContexteAbs) => c.moi.profil !== "COLLABORATEUR" && c.vue !== "collaborateur";

const periodeDemande = (d: Pick<DemandeLigne, "debut" | "fin" | "debutApresMidi" | "finAMidi">): Periode => ({
  debut: d.debut, fin: d.fin, debutApresMidi: d.debutApresMidi, finAMidi: d.finAMidi,
});

const comparerDates = (a: DemandeLigne, b: DemandeLigne) => a.debut.localeCompare(b.debut) || a.fin.localeCompare(b.fin);

const mapPersonnes = (liste: PersonneAbs[]) => new Map(liste.map((p) => [p.id, p]));

/** Lecture de l'identifiant d'une demande (UUID) : tout le reste est refusé tel quel (jamais une requête avec une valeur libre). */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const idValide = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

/** Rôle exercé dans l'application (RG-GTA-72 point 8), pas le poste du CSV ; écriture neutre. */
const ROLE_MANAGER = "manager";
const ROLE_RH = "RH référent·e";

/**
 * Libellé du valideur pour le DEMANDEUR seul (D-077, D-080) : « Prénom NOM » et « Prénom NOM (rôle) ».
 * Maladie : jamais de nom (« le service RH », D-080). Jamais utilisé dans une vue partagée (RG-GTA-85).
 */
function libelleValideur(v: Valideur, identites: Map<number, Identite>, type?: TypeAbsence): { prenom: string | null; nomComplet: string | null } {
  // RG-GTA-72 pt 8 (L-01) : un nom n'est donné que pour le manager ou le RH désigné ; en repli ou sans valideur : « le service RH »
  if (circuitRh(type) || (v.via !== "manager" && v.via !== "designe")) return { prenom: null, nomComplet: null };
  const i = identites.get(v.ids[0]);
  if (!i) return { prenom: null, nomComplet: null };
  return { prenom: nom(i), nomComplet: `${nom(i)} (${v.via === "manager" ? ROLE_MANAGER : ROLE_RH})` };
}

// ---------------------------------------------------------------------------
// Annulation automatique d'une personne devenue inactive (RG-GTA-82)
// ---------------------------------------------------------------------------

/** Les demandes « En attente » d'une personne devenue inactive passent « Annulée » (auteur Système, motif « Contrat échu le … »). */
async function balayerInactifs(c: ContexteAbs, personnes: Map<number, PersonneAbs>, enAttente: DemandeLigne[]): Promise<DemandeLigne[]> {
  const restantes: DemandeLigne[] = [];
  for (const d of enAttente) {
    const p = personnes.get(d.idCollaborateur);
    if (p && !estActifLe(p, c.dateRef) && p.dateFin) {
      await c.depot.annuler({ id: d.id, auteur: 0, auteurLibelle: "Système", origine: "systeme", motif: `Contrat échu le ${p.dateFin.slice(8, 10)}/${p.dateFin.slice(5, 7)}/${p.dateFin.slice(0, 4)}` });
    } else restantes.push(d);
  }
  return restantes;
}

/**
 * ANO-A-01 : le balayage se fait aussi À LA CONSULTATION (détail, fiche), pas seulement à l'ouverture de « Demandes à valider ».
 * Renvoie vrai si au moins une demande « En attente » de cette personne vient de passer « Annulée » (le lecteur relit alors).
 */
async function balayerPersonne(c: ContexteAbs, personnes: Map<number, PersonneAbs>, idPersonne: number): Promise<boolean> {
  const p = personnes.get(idPersonne);
  if (!p || estActifLe(p, c.dateRef) || !p.dateFin) return false;
  const enAttente = (await c.depot.demandesDe(idPersonne)).filter((d) => d.statut === "en_attente");
  if (enAttente.length === 0) return false;
  await balayerInactifs(c, personnes, enAttente);
  return true;
}

/** ANO-A-04 : seule la VUE RH d'un RH_ADMIN voit et traite une Maladie ; en vue manager il voit ce que voit un manager (RG-GTA-98). */
/**
 * Valideur d'une demande (RG-GTA-72, 177). Télétravail : le manager donne le PREMIER accord ; une fois donné, le RH désigné du service
 * donne le SECOND (même circuit que la Maladie). Sans manager valideur (désigné, repli), un seul accord, celui du RH.
 */
function valideurDemande(demandeur: PersonneAbs, d: { type: TypeAbsence; accordManagerLe?: string | null }, personnes: Map<number, PersonneAbs>, jour: DateIso): Valideur {
  const v = calculerValideur(demandeur, d.type, personnes, jour, true);
  if (d.type === "TELETRAVAIL" && d.accordManagerLe && v.via === "manager") return calculerValideur(demandeur, "Maladie", personnes, jour, true);
  return v;
}

/** Étape de la demande de télétravail pour son valideur : 1 = accord du manager, 2 = accord du RH ; null = ce n'est pas un télétravail en deux temps. */
const etapeTeletravail = (d: { type: TypeAbsence; accordManagerLe?: string | null }, v: Valideur): 1 | 2 | null =>
  d.type !== "TELETRAVAIL" ? null : v.via === "manager" ? 1 : d.accordManagerLe ? 2 : null;

const voitLaMaladie = (c: ContexteAbs) => c.moi.profil === "RH_ADMIN" && c.vue === "rh";

// ---------------------------------------------------------------------------
// Faire une demande d'absence (A-02) : données du formulaire
// ---------------------------------------------------------------------------

export interface DonneesPose {
  statut: "ok";
  contrat: string;
  /** Types proposés (RG-GTA-60) : calculés par le serveur, jamais lus dans le navigateur. */
  types: TypeAbsence[];
  soldes: { cp: number | null; rtt: number | null; cpN1?: number };
  aujourdhui: DateIso;
  dateEmbauche: DateIso;
  dateFinContrat: DateIso | null;
  /** Mes autres absences « En attente » ou « Validée » : sert à l'aperçu du calcul (chevauchement, solde prévisionnel). */
  existantes: (AbsenceExistante & { id: string })[];
  /** « Prénom NOM » du valideur (« Envoyer à Adrien FRANCOIS ») ; null : « le service RH » (Maladie, sans manager actif). */
  valideurPrenom: string | null;
  /** « Prénom NOM (rôle) » du valideur, pour le message de solde (RG-GTA-72 pt 8, L-06). */
  valideurComplet: string | null;
  /** Prénom du valideur pour une Maladie : toujours null (le service RH). */
  valideurPrenomMaladie: null;
  /** Aucun valideur trouvable pour ce type (QM-01). */
  sansValideur: boolean;
  sansValideurMaladie: boolean;
  brouillon: (EntreeBrouillon & { id: string }) | null;
}

const enExistante = (d: DemandeLigne): AbsenceExistante & { id: string } => ({
  id: d.id, ...periodeDemande(d), statut: d.statut === "validee" ? "validee" : "en_attente", type: d.type, duree: d.duree ?? calculerDuree(periodeDemande(d)),
});

/** Données du formulaire « Faire une demande d'absence » (pour soi) : tout vient de la session. */
export async function preparerPose(c: ContexteAbs, idBrouillon?: unknown): Promise<DonneesPose | Refus> {
  if (!peutPoser(c)) return refuse;
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const [soldes, demandes] = await Promise.all([c.depot.soldes(c.moi.id), c.depot.demandesDe(c.moi.id)]);
  const types = typesAutorises(moi.typeContrat);
  const vCp = calculerValideur(moi, "CP", personnes, c.dateRef, true);
  const vMal = calculerValideur(moi, "Maladie", personnes, c.dateRef, true);
  const id = vCp.via !== "aucun" ? await c.depot.identites(vCp.ids) : [];
  const existantes = demandes.filter((d) => d.statut === "en_attente" || d.statut === "validee").map(enExistante);
  let brouillon: DonneesPose["brouillon"] = null;
  if (idValide(idBrouillon)) {
    const b = demandes.find((d) => d.id === idBrouillon && d.statut === "brouillon");
    if (b) brouillon = { id: b.id, type: b.type, debut: b.debut, fin: b.fin, debutApresMidi: b.debutApresMidi, finAMidi: b.finAMidi, commentaire: b.commentaire, arret: b.type === "Maladie" ? await c.depot.arretDe(b.id) : null };
  }
  return {
    statut: "ok", contrat: moi.typeContrat, types, soldes, aujourdhui: c.dateRef, dateEmbauche: moi.dateEmbauche, dateFinContrat: moi.dateFin,
    existantes: existantes.filter((e) => !brouillon || e.id !== brouillon.id),
    valideurPrenom: libelleValideur(vCp, new Map(id.map((i) => [i.id, i])), "CP").prenom, valideurComplet: libelleValideur(vCp, new Map(id.map((i) => [i.id, i])), "CP").nomComplet, valideurPrenomMaladie: null,
    sansValideur: vCp.via === "aucun", sansValideurMaladie: vMal.via === "aucun", brouillon,
  };
}

// ---------------------------------------------------------------------------
// Saisie : brouillon et envoi (RG-GTA-65)
// ---------------------------------------------------------------------------

export interface SaisieNavigateur {
  type: unknown;
  debut: unknown;
  fin: unknown;
  debutApresMidi: unknown;
  finAMidi: unknown;
  commentaire: unknown;
  /** Brouillon repris (identifiant non prévisible). Le demandeur, lui, n'est JAMAIS lu dans la saisie. */
  idBrouillon?: unknown;
  /** Arrêt maladie (RG-GTA-165) : « oui » / « non » ou booléen ; date AAAA-MM-JJ. Ignorés hors Maladie. */
  arretProlongation?: unknown;
  arretDateEffet?: unknown;
  arretSortieAutorisee?: unknown;
}

const bool = (v: unknown) => v === true;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const ouiNon = (v: unknown): boolean | null => (v === true || v === "oui" ? true : v === false || v === "non" ? false : null);

export type ReponseEnvoi =
  | { statut: "ok"; id: string; etat: "brouillon" | "en_attente" | "validee"; duree: number; valideurPrenom: string | null; solde: number | null; typeSolde: "CP" | "RTT" | null; alerte: boolean }
  | Echec
  | Refus;

/**
 * Enregistre un brouillon ou envoie une demande. Le demandeur est la personne connectée, la durée et le statut sont calculés ici :
 * toute valeur correspondante envoyée par le navigateur est ignorée (CT-ABS-05 à 08).
 */
export async function envoyerDemande(c: ContexteAbs, saisie: SaisieNavigateur, mode: "brouillon" | "envoyer"): Promise<ReponseEnvoi> {
  if (!peutPoser(c)) return refuse;
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;

  const type = saisie.type;
  const idBrouillon = idValide(saisie.idBrouillon) ? saisie.idBrouillon : null;
  const entree = {
    type: (typeof type === "string" ? type : "") as TypeAbsence | "",
    debut: texte(saisie.debut), fin: texte(saisie.fin), debutApresMidi: bool(saisie.debutApresMidi), finAMidi: bool(saisie.finAMidi),
    commentaire: texte(saisie.commentaire),
    arret: ((): ArretMaladie | null => (saisie.type === "Maladie"
      ? { prolongation: ouiNon(saisie.arretProlongation), dateEffet: estDateIso(texte(saisie.arretDateEffet)) ? texte(saisie.arretDateEffet) : "", sortieAutorisee: ouiNon(saisie.arretSortieAutorisee) }
      : null))(),
  };

  if (mode === "brouillon") {
    // Brouillon : aucun contrôle métier, seulement un type connu, des dates lisibles et un commentaire de longueur permise
    if (!entree.type) return echec("type_manquant", M.typeManquant);
    if (!estType(entree.type)) return echec("type_inconnu", M.typeInconnu);
    if (!estDateIso(entree.debut) || !estDateIso(entree.fin)) return echec("date_manquante", M.dateManquante);
    if (entree.fin < entree.debut) return echec("fin_avant_debut", M.finAvantDebut);
    if (entree.debut === entree.fin && entree.debutApresMidi && entree.finAMidi) return echec("demi_journee", M.demiJournee);
    if (entree.commentaire.length > MAX_COMMENTAIRE) return echec("commentaire_long", M.commentaireLong(entree.commentaire.length));
    const r = await c.depot.enregistrerBrouillon(c.moi.id, {
      type: entree.type, debut: entree.debut, fin: entree.fin, debutApresMidi: entree.debutApresMidi, finAMidi: entree.finAMidi,
      commentaire: commentaireRetenu(entree.type, entree.commentaire), arret: arretRetenu(entree.type, entree.arret),
    }, idBrouillon);
    if (!r.ok) return refuse;
    return { statut: "ok", id: r.id, etat: "brouillon", duree: calculerDuree({ debut: entree.debut, fin: entree.fin, debutApresMidi: entree.debutApresMidi, finAMidi: entree.finAMidi }), valideurPrenom: null, solde: null, typeSolde: null, alerte: false };
  }

  // Envoi : contrôles bloquants dans l'ordre de RG-GTA-65, sur MES absences seulement
  const [demandes, soldes] = await Promise.all([c.depot.demandesDe(c.moi.id), c.depot.soldes(c.moi.id)]);
  const existantes = demandes.filter((d) => (d.statut === "en_attente" || d.statut === "validee") && d.id !== idBrouillon).map(enExistante);
  const controle: ContexteControle = {
    typeContrat: moi.typeContrat, dateEmbauche: moi.dateEmbauche, dateFinContrat: moi.dateFin, aujourdhui: c.dateRef, existantes, soldes,
  };
  const r = controlerEnvoi(entree, controle);
  if (!r.ok) return echec(r.code, r.message);
  const t = entree.type as TypeAbsence;

  const indispo = estIndisponibilite(moi.typeContrat, t);
  const v = calculerValideur(moi, t, personnes, c.dateRef, true);
  if (!indispo && v.via === "aucun") return echec("aucun_valideur", M.aucunValideur); // QM-01 : envoi refusé, brouillon conservé

  const rpc = await c.depot.envoyer({
    idCollaborateur: c.moi.id,
    auteurLibelle: libelleAuteur(c),
    entree: { type: t, debut: entree.debut, fin: entree.fin, debutApresMidi: entree.debutApresMidi, finAMidi: entree.finAMidi, commentaire: commentaireRetenu(t, entree.commentaire), arret: arretRetenu(t, entree.arret) },
    duree: r.duree, // calculée ici : la valeur du navigateur n'existe pas
    statut: indispo ? "validee" : "en_attente",
    idBrouillon,
    valideurs: indispo ? [] : v.ids,
  });
  if (!rpc.ok) {
    if (rpc.code === "chevauchement") {
      const k = rpc.conflit as { debut: string; fin: string; statut: string } | undefined;
      return echec("chevauchement", M.chevauchement(k?.debut ?? entree.debut, k?.fin ?? entree.fin, k?.statut === "validee" ? "Validée" : "En attente"));
    }
    return refuse;
  }
  const idsId = !indispo && !circuitRh(t) && v.via !== "aucun" ? await c.depot.identites(v.ids) : [];
  return {
    statut: "ok", id: String(rpc.id), etat: indispo ? "validee" : "en_attente", duree: r.duree,
    valideurPrenom: libelleValideur(v, new Map(idsId.map((i) => [i.id, i])), t).prenom,
    solde: typeDeduitSolde(t) ? (typeDeduitSolde(t) === "cp" ? soldes.cp : soldes.rtt) : null,
    typeSolde: typeDeduitSolde(t) ? (t as "CP" | "RTT") : null,
    alerte: r.alerte !== null,
  };
}

/** Suppression d'un brouillon : seulement le sien, sans trace (RG-GTA-65). */
export async function supprimerBrouillon(c: ContexteAbs, id: unknown): Promise<{ statut: "ok" } | Refus> {
  if (!idValide(id)) return refuse;
  return (await c.depot.supprimerBrouillon(c.moi.id, id)) ? { statut: "ok" } : refuse;
}

// ---------------------------------------------------------------------------
// Mes absences (A-03) et détail (A-04)
// ---------------------------------------------------------------------------

export interface LigneMesAbsences {
  id: string;
  type: TypeAbsence;
  debut: DateIso;
  fin: DateIso;
  debutApresMidi: boolean;
  finAMidi: boolean;
  duree: number | null;
  statut: StatutDemande;
  indisponibilite: boolean;
  /** « chez Adrien FRANCOIS » (En attente) ; null : « le service RH ». */
  chez: string | null;
  /** RG-GTA-225 : mon manager n'est plus actif, la demande est chez le RH. */
  managerInactif?: boolean;
  decideur: string | null;
  /** RG-GTA-228 : date d'envoi de la demande (fil « Demande envoyée le… »). */
  envoyeeLe: string | null;
  decideLe: string | null;
  motifRefus: string | null;
  motifAnnulation: string | null;
  annulationOrigine: "auteur" | "rh" | "systeme" | null;
  peutAnnuler: boolean;
  /** Absence validée qui a déjà commencé : texte « Contacte ton service RH » au lieu du bouton. */
  dejaCommencee: boolean;
  /** Solde après validation pour un CP/RTT en attente (solde prévisionnel, RG-GTA-69). */
  apresValidation: { type: "CP" | "RTT"; valeur: number } | null;
}

export interface MesAbsences {
  statut: "ok";
  contrat: string;
  soldes: { cp: number | null; rtt: number | null; /** RG-GTA-190 : solde de l'année suivante (≤ 0) après congés N+1 pris par anticipation. */ cpN1?: number };
  aVenir: LigneMesAbsences[];
  brouillons: LigneMesAbsences[];
  historique: LigneMesAbsences[];
}

async function enrichirMesLignes(c: ContexteAbs, demandes: DemandeLigne[], personnes: Map<number, PersonneAbs>, soldes: { cp: number | null; rtt: number | null; cpN1?: number }): Promise<LigneMesAbsences[]> {
  const moi = personnes.get(c.moi.id)!;
  const idsNoms = new Set<number>();
  const valideurs = new Map<string, Valideur>();
  for (const d of demandes) {
    if (d.decidePar) idsNoms.add(d.decidePar);
    if (d.statut === "en_attente") {
      const v = valideurDemande(moi, d, personnes, c.dateRef);
      valideurs.set(d.id, v);
      if (v.via !== "aucun" && !circuitRh(d.type) && !(d.type === "TELETRAVAIL" && d.accordManagerLe)) idsNoms.add(v.ids[0]);
    }
  }
  const noms = new Map((idsNoms.size ? await c.depot.identites([...idsNoms]) : []).map((i) => [i.id, i]));
  const attente = demandes.filter((d) => d.statut === "en_attente").map(enExistante);
  return demandes.map((d): LigneMesAbsences => {
    const v = valideurs.get(d.id);
    const sType = typeDeduitSolde(d.type);
    const solde = sType === "cp" ? soldes.cp : sType === "rtt" ? soldes.rtt : null;
    return {
      id: d.id, type: d.type, debut: d.debut, fin: d.fin, debutApresMidi: d.debutApresMidi, finAMidi: d.finAMidi,
      duree: d.duree ?? calculerDuree(periodeDemande(d)), statut: d.statut, indisponibilite: d.indisponibilite,
      chez: v ? libelleValideur(v, noms, d.type).nomComplet : null,
      managerInactif: d.statut === "en_attente" && managerInactif(moi, personnes, c.dateRef),
      decideur: d.decidePar ? nom(noms.get(d.decidePar)) || null : null,
      envoyeeLe: d.envoyeeLe, decideLe: d.decideLe, motifRefus: d.motifRefus,
      // Le motif d'une annulation faite par le RH est lu par l'intéressé (rgpd §2) ; jamais montré à un manager
      motifAnnulation: d.motifAnnulation, annulationOrigine: d.annulationOrigine,
      peutAnnuler: d.statut === "en_attente" || (d.statut === "validee" && auteurPeutAnnulerValidee(d.debut, c.dateRef)),
      dejaCommencee: d.statut === "validee" && !auteurPeutAnnulerValidee(d.debut, c.dateRef) && d.fin >= c.dateRef,
      apresValidation:
        d.statut === "en_attente" && sType && solde !== null
          ? {
              type: d.type as "CP" | "RTT",
              valeur: Math.round((soldePrevisionnel(solde, attente.filter((e) => e.id !== d.id), d.type as "CP" | "RTT") - (d.duree ?? calculerDuree(periodeDemande(d)))) * 10) / 10,
            }
          : null,
    };
  });
}

/** « Mes absences » : soldes, à venir et en cours, brouillons, historique 12 mois (RG-GTA-84). Mes propres données, type compris. */
export async function mesAbsences(c: ContexteAbs): Promise<MesAbsences | Refus> {
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const [soldes, demandes] = await Promise.all([c.depot.soldes(c.moi.id), c.depot.demandesDe(c.moi.id)]);
  const lignes = await enrichirMesLignes(c, demandes, personnes, soldes);
  const parDate = (a: LigneMesAbsences, b: LigneMesAbsences) => a.debut.localeCompare(b.debut);
  const aVenir = lignes.filter((l) => (l.statut === "en_attente" || l.statut === "validee") && l.fin >= c.dateRef).sort(parDate);
  const brouillons = lignes.filter((l) => l.statut === "brouillon").sort(parDate);
  const historique = lignes
    .filter((l) => l.statut !== "brouillon" && !aVenir.includes(l) && dansHistorique12Mois(l.fin, c.dateRef))
    .sort((a, b) => b.debut.localeCompare(a.debut));
  return { statut: "ok", contrat: moi.typeContrat, soldes, aVenir, brouillons, historique };
}

export interface SuiviLigne { quand: string; texte: string }
export interface DetailDemande {
  statut: "ok";
  /** « soi » : mon détail ; « rh » : un RH_ADMIN lit la demande d'un autre (journal et annulation possibles). */
  lecteur: "soi" | "rh";
  ligne: LigneMesAbsences;
  demandeur: { id: number; nom: string; prenom: string };
  commentaire: string | null;
  commentaireRefus: string | null;
  soldeCp: number | null;
  soldeRtt: number | null;
  journal: LigneJournalVue[];
  peutAnnulerParRh: boolean;
  suivi: SuiviLigne[];
  /** Champs de l'arrêt (RG-GTA-165) : la personne et le RH seulement, jamais le manager. */
  arret: ArretMaladie | null;
  /** Pièce jointe (RG-GTA-166) : la personne et le RH seulement. */
  pieceJointe: { nom: string | null; deposeLe: string | null; verifieLe: string | null } | null;
  /** RG-GTA-175 : cette demande est la paternité non accolée au congé de naissance ; lu du RH seulement. */
  anomaliePaternite: boolean;
  /** Règle des 184 jours (D-168) : jours continus de l'arrêt, seulement s'ils dépassent le plafond ; lu du RH seulement. */
  anomalieArret: { jours: number } | null;
  /** La personne peut déposer son arrêt (Maladie En attente ou Validée, en vue collaborateur). */
  peutDeposerArret: boolean;
  /** Le RH peut marquer l'arrêt vérifié (Maladie En attente ou Validée, vue RH, pas la sienne). */
  peutVerifierArret: boolean;
}
export interface LigneJournalVue {
  quand: string;
  evenement: string;
  texte: string;
}

const EVENEMENTS: Record<string, string> = {
  envoi: "En attente", indisponibilite: "Validée (indisponibilité déclarée)", validation: "Validée", prise_en_compte: "Validée (prise en compte)",
  refus: "Refusée", annulation_auteur: "Annulée par l'auteur", annulation_rh: "Annulée par un RH_ADMIN", annulation_systeme: "Annulée par le système", regularisation: "Régularisée par un RH_ADMIN",
  delegation_creee: "Délégation créée", delegation_revoquee: "Délégation révoquée", tentative_refusee: "Tentative refusée",
};

function vueJournal(l: LigneJournal, noms: Map<number, Identite>): LigneJournalVue {
  const solde = l.soldeType && l.soldeAvant !== null && l.soldeApres !== null
    ? ` — ${l.soldeType.toUpperCase()} ${String(l.soldeAvant).replace(".", ",")} → ${String(l.soldeApres).replace(".", ",")}` : "";
  const pour = l.pourCompteDe && l.evenement !== "delegation_creee" && l.evenement !== "delegation_revoquee"
    ? ` — pour le compte de ${nom(noms.get(l.pourCompteDe)) || l.pourCompteDe} (délégation)` : "";
  const motif = l.motif ? ` — motif : ${l.motif}` : "";
  const detail = l.detail ? ` — ${l.detail}` : "";
  return { quand: dateHeureFr(l.creeLe), evenement: l.evenement, texte: `${EVENEMENTS[l.evenement] ?? l.evenement} — ${l.auteurLibelle}${solde}${pour}${motif}${detail}` };
}

/**
 * Détail d'une demande. Lisible par son auteur et par un RH_ADMIN actif (hors brouillons d'autrui). Toute autre personne,
 * y compris 1094 pour une demande de 1004 : refus neutre, sans dire si la demande existe (QR-23).
 */
export async function detailDemande(c: ContexteAbs, idDemande: unknown): Promise<DetailDemande | Refus> {
  if (!idValide(idDemande)) return refuse;
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  let d = await c.depot.demande(idDemande);
  if (!d) return refuse;
  if (d.statut === "en_attente" && (await balayerPersonne(c, personnes, d.idCollaborateur))) {
    d = await c.depot.demande(idDemande); // RG-GTA-82 : relu après l'annulation automatique
    if (!d) return refuse;
  }
  const soi = d.idCollaborateur === c.moi.id;
  const rh = c.moi.profil === "RH_ADMIN" && c.vue === "rh" && d.statut !== "brouillon";
  if (!soi && !rh) {
    await c.depot.tracer(c.moi.id, libelleAuteur(c), null, "lecture refusée");
    return refuse;
  }
  const demandeur = personnes.get(d.idCollaborateur);
  if (!demandeur) return refuse;
  const soldes = await c.depot.soldes(d.idCollaborateur);
  const [ligneBrute] = await enrichirMesLignes({ ...c, moi: { ...c.moi, id: d.idCollaborateur } }, [d], personnes, soldes);
  // L-02 (RG-GTA-72 pt 8-9, RG-GTA-85) : le nom du valideur n'est lu que par le demandeur
  const ligne = soi ? ligneBrute : { ...ligneBrute, chez: null };
  const [ident] = await c.depot.identites([d.idCollaborateur]);
  const journal = rh && !soi ? await c.depot.journalDe(d.id) : [];
  const idsJ = new Set<number>();
  for (const j of journal) if (j.pourCompteDe) idsJ.add(j.pourCompteDe);
  const noms = new Map((idsJ.size ? await c.depot.identites([...idsJ]) : []).map((i) => [i.id, i]));
  const suivi: SuiviLigne[] = [];
  if (d.envoyeeLe) suivi.push({ quand: dateHeureFr(d.envoyeeLe), texte: d.indisponibilite ? "Indisponibilité déclarée par toi" : "Envoyée par toi" });
  // RG-GTA-240 : le fil montre aussi la décision (qui, quand, motif)
  if (ligneBrute.decideLe && (d.statut === "refusee" || d.statut === "validee")) {
    const qui = ligneBrute.decideur ?? "le service RH";
    suivi.push({
      quand: dateHeureFr(ligneBrute.decideLe),
      texte: d.statut === "refusee" ? `Refusée par ${qui}${ligneBrute.motifRefus ? ` · motif : ${ligneBrute.motifRefus}` : ""}` : `Validée par ${qui}`,
    });
  }
  return {
    statut: "ok", lecteur: soi ? "soi" : "rh", ligne,
    demandeur: { id: d.idCollaborateur, nom: ident?.nom ?? "", prenom: ident?.prenom ?? "" },
    commentaire: d.commentaire, commentaireRefus: d.commentaireRefus,
    soldeCp: soldes.cp, soldeRtt: soldes.rtt,
    journal: journal.map((j) => vueJournal(j, noms)),
    peutAnnulerParRh: rh && !soi && d.statut === "validee",
    suivi,
    arret: d.type === "Maladie" ? await c.depot.arretDe(d.id) : null, // soi ou RH : contrôlé plus haut
    pieceJointe: d.type === "Maladie" ? await c.depot.arretFichierDe(d.id) : null,
    anomalieArret: rh && !soi && d.type === "Maladie" ? await anomalieDe(c, d) : null,
    anomaliePaternite: rh && !soi && d.type === "PATERNITE" ? (await paterniteNonAccoleeDe(c, d.idCollaborateur)) === d.id : false,
    peutDeposerArret: soi && d.type === "Maladie" && (d.statut === "en_attente" || d.statut === "validee") && peutPoser(c),
    peutVerifierArret: rh && !soi && d.type === "Maladie" && (d.statut === "en_attente" || d.statut === "validee"),
  };
}

// ---------------------------------------------------------------------------
// Annulation (RG-GTA-77, 78, 79)
// ---------------------------------------------------------------------------

export type ReponseAnnulation =
  | { statut: "ok"; ancienStatut: StatutDemande; typeSolde: "CP" | "RTT" | null; solde: number | null; prenom: string; valideurPrenom: string | null }
  | Echec
  | Refus;

/** Le demandeur annule SA demande : En attente à tout moment ; Validée seulement si elle commence après aujourd'hui. */
export async function annulerMaDemande(c: ContexteAbs, idDemande: unknown): Promise<ReponseAnnulation> {
  if (!idValide(idDemande)) return refuse;
  const d = await c.depot.demande(idDemande);
  if (!d || d.idCollaborateur !== c.moi.id) {
    if (d) await c.depot.tracer(c.moi.id, libelleAuteur(c), d.id, "annulation de la demande d'un autre");
    return refuse;
  }
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  if (d.statut === "refusee" || d.statut === "annulee") return echec("statut_definitif", M.statutDefinitif(d.statut === "refusee" ? "refusée" : "annulée"));
  if (d.statut === "brouillon") return refuse;
  if (d.statut === "validee" && !auteurPeutAnnulerValidee(d.debut, c.dateRef)) {
    await c.depot.tracer(c.moi.id, libelleAuteur(c), d.id, "annulation d'une absence commencée");
    return echec("deja_commencee", M.dejaCommencee);
  }
  const v = valideurDemande(moi, d, personnes, c.dateRef);
  const r = await c.depot.annuler({ id: d.id, auteur: c.moi.id, auteurLibelle: libelleAuteur(c), origine: "auteur", motif: null });
  if (!r.ok) {
    if (r.code === "deja_commencee") return echec("deja_commencee", M.dejaCommencee);
    if (r.code === "statut_definitif") return echec("statut_definitif", M.statutDefinitif("annulée"));
    return refuse;
  }
  const idsV = v.via !== "aucun" && !circuitRh(d.type) ? await c.depot.identites(v.ids) : [];
  return {
    statut: "ok", ancienStatut: r.ancien_statut as StatutDemande, typeSolde: r.solde_type ? (String(r.solde_type).toUpperCase() as "CP" | "RTT") : null,
    solde: typeof r.solde_apres === "number" ? r.solde_apres : null, prenom: c.moi.prenom,
    valideurPrenom: libelleValideur(v, new Map(idsV.map((i) => [i.id, i])), d.type).prenom,
  };
}

export type ReponseAnnulationRh = { statut: "ok"; prenom: string; typeSolde: "CP" | "RTT" | null; solde: number | null } | Echec | Refus;

/** Un RH_ADMIN actif annule l'absence VALIDÉE d'un AUTRE, avec un motif de 5 à 255 caractères (RG-GTA-78). Jamais un manager. */
export async function annulerParRh(c: ContexteAbs, idDemande: unknown, motifBrut: unknown): Promise<ReponseAnnulationRh> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh") {
    if (idValide(idDemande)) await c.depot.tracer(c.moi.id, libelleAuteur(c), idDemande, "annulation RH sans être RH_ADMIN");
    return refuse;
  }
  if (!idValide(idDemande)) return refuse;
  const d = await c.depot.demande(idDemande);
  if (!d || d.statut === "brouillon") return refuse;
  const [ident] = await c.depot.identites([d.idCollaborateur]);
  if (d.idCollaborateur === c.moi.id) return echec("propre_demande", M.annulationPropre);
  const motif = typeof motifBrut === "string" ? motifBrut.trim() : "";
  if (motif.length < 5) return echec("motif_court", M.motifAnnulationCourt(ident?.prenom ?? "Le collaborateur"));
  if (motif.length > 255) return echec("motif_long", M.motifAnnulationLong);
  if (d.statut !== "validee") return echec("statut_definitif", d.statut === "en_attente" ? M.statutDefinitif("annulée").replace("annulée", "en attente") : M.statutDefinitif(d.statut === "refusee" ? "refusée" : "annulée"));
  const r = await c.depot.annuler({ id: d.id, auteur: c.moi.id, auteurLibelle: libelleAuteur(c), origine: "rh", motif });
  if (!r.ok) return r.code === "propre_demande" ? echec("propre_demande", M.annulationPropre) : refuse;
  return {
    statut: "ok", prenom: ident?.prenom ?? "", typeSolde: r.solde_type ? (String(r.solde_type).toUpperCase() as "CP" | "RTT") : null,
    solde: typeof r.solde_apres === "number" ? r.solde_apres : null,
  };
}

// ---------------------------------------------------------------------------
// Demandes à valider (A-07, RG-GTA-86)
// ---------------------------------------------------------------------------

export interface CarteDemande {
  id: string;
  demandeur: { id: number; nom: string; prenom: string; poste: string };
  /** Type affiché au seul valideur ou au RH désigné. Une Maladie n'arrive jamais à un manager (RG-GTA-61). */
  type: TypeAbsence;
  maladie: boolean;
  debut: DateIso;
  fin: DateIso;
  debutApresMidi: boolean;
  finAMidi: boolean;
  /** Durée recalculée par le serveur (RG-GTA-75). */
  duree: number;
  solde: { type: "CP" | "RTT"; actuel: number; apres: number; insuffisant: boolean } | null;
  commentaire: string | null;
  envoyeeLe: string | null;
  /** RG-GTA-225 : affiché au RH — le manager de la fiche est inactif, la demande lui est adressée. */
  managerInactif?: boolean;
  parDelegationDe: { nom: string; jusquau: DateIso } | null;
  /** RG-GTA-177 : étape d'une demande de télétravail pour ce valideur (1 = accord du manager, 2 = accord du RH) ; null pour un autre type. */
  etapeTeletravail: 1 | 2 | null;
  /** RG-GTA-174 : réserve au-delà de 10 jours ouvrés dans l'année civile (demande comprise) ; null sinon ou pour un autre type. Non bloquant. */
  alerteReserve: AlerteReserve | null;
  /**
   * D-147 (RG-GTA-159) : collègues de la même équipe (même manager que le demandeur, actifs) déjà absents (absence VALIDÉE) sur au moins
   * un jour de la demande. Prénom et nom seulement, jamais le type d'absence (RG-GTA-119). null : non calculé (Maladie, ou lecture en panne).
   */
  absentsMemesDates: { prenom: string; nom: string }[] | null;
}

export interface BanniereDelegation { pour: string; jusquau: DateIso }

export interface DemandesAValider {
  statut: "ok";
  cartes: CarteDemande[];
  /** « Tu remplaces … jusqu'au … » : délégations reçues en cours. */
  remplacements: BanniereDelegation[];
  /** « Aucun désigné actif » : bannière d'alerte du repli (QA-12). */
  repli: string[];
}

/** Liste « Demandes à valider » : calculée par le serveur ; jamais les siennes ; jamais une Maladie pour un manager. */
export async function demandesAValider(c: ContexteAbs): Promise<DemandesAValider | Refus> {
  if (!peutValider(c)) return refuse;
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const [delegations, enAttenteBrutes] = await Promise.all([c.depot.delegations(), c.depot.demandesEnAttente()]);
  const enAttente = await balayerInactifs(c, personnes, enAttenteBrutes);

  const retenues: { d: DemandeLigne; pour: number | null }[] = [];
  const repli = new Set<string>();
  for (const d of enAttente) {
    const demandeur = personnes.get(d.idCollaborateur);
    if (!demandeur) continue;
    const v = valideurDemande(demandeur, d, personnes, c.dateRef);
    if (v.via === "repli" && v.ids.includes(c.moi.id)) repli.add(demandeur.codeService);
    const droit = droitDeTraiter(c.moi.id, d.idCollaborateur, v, delegations, personnes, c.dateRef);
    if (droit.droit === "aucun") continue;
    if (circuitRh(d.type) && !voitLaMaladie(c)) continue; // jamais de Maladie pour un manager ni en vue manager (défense en profondeur)
    retenues.push({ d, pour: droit.droit === "delegataire" ? droit.pour : null });
  }

  const idsNoms = [...new Set([...retenues.map((r) => r.d.idCollaborateur), ...retenues.flatMap((r) => (r.pour ? [r.pour] : []))])];
  const noms = new Map((idsNoms.length ? await c.depot.identites(idsNoms) : []).map((i) => [i.id, i]));
  const soldesParId = new Map<number, { cp: number | null; rtt: number | null }>();
  for (const id of new Set(retenues.map((r) => r.d.idCollaborateur))) soldesParId.set(id, await c.depot.soldes(id));
  const attenteParPersonne = new Map<number, DemandeLigne[]>();
  for (const d of enAttente) attenteParPersonne.set(d.idCollaborateur, [...(attenteParPersonne.get(d.idCollaborateur) ?? []), d]);

  // D-147, RG-GTA-159 : collègues de la même équipe déjà absents sur les mêmes dates (une seule lecture pour toutes les cartes)
  const collegues = (idDemandeur: number): number[] => {
    const m = personnes.get(idDemandeur)?.idManager ?? null;
    if (m === null) return [];
    return [...personnes.values()].filter((p) => p.id !== idDemandeur && p.idManager === m && estActifLe(p, c.dateRef)).map((p) => p.id);
  };
  const nonMaladie = retenues.filter((r) => !circuitRh(r.d.type));
  let validees: DemandeLigne[] | null = [];
  let nomsCollegues = new Map<number, { nom: string; prenom: string }>();
  if (nonMaladie.length) {
    try {
      const ids = [...new Set(nonMaladie.flatMap((r) => collegues(r.d.idCollaborateur)))];
      const du = nonMaladie.map((r) => r.d.debut).sort()[0];
      const au = nonMaladie.map((r) => r.d.fin).sort().reverse()[0];
      validees = ids.length ? (await c.depot.valideesDans(ids, du, au)).filter((x) => x.statut === "validee") : [];
      const idsAbs = [...new Set(validees.map((x) => x.idCollaborateur))];
      nomsCollegues = new Map((idsAbs.length ? await c.depot.identites(idsAbs) : []).map((i) => [i.id, { nom: i.nom, prenom: i.prenom }]));
    } catch {
      validees = null; // la carte reste affichée, sans l'information
    }
  }
  const absentsPendant = (d: DemandeLigne): { prenom: string; nom: string }[] | null => {
    if (circuitRh(d.type) || validees === null) return null;
    const ids = new Set(collegues(d.idCollaborateur));
    const vus = new Set<number>();
    for (const x of validees) if (ids.has(x.idCollaborateur) && x.debut <= d.fin && x.fin >= d.debut) vus.add(x.idCollaborateur);
    return [...vus].map((id) => nomsCollegues.get(id)).filter((x): x is { nom: string; prenom: string } => !!x)
      .map((x) => ({ prenom: x.prenom, nom: x.nom })).sort((a, b) => a.nom.localeCompare(b.nom, "fr") || a.prenom.localeCompare(b.prenom, "fr"));
  };

  // RG-GTA-174 : réserve En attente et Validée de chaque demandeur concerné (une lecture par personne, seulement s'il y a une demande de Réserve)
  const reserveParPersonne = new Map<number, (AbsenceExistante & { id: string })[]>();
  for (const id of new Set(retenues.filter((r) => r.d.type === "RESERVE").map((r) => r.d.idCollaborateur))) {
    reserveParPersonne.set(id, (await c.depot.demandesDe(id)).filter((x) => x.type === "RESERVE" && (x.statut === "en_attente" || x.statut === "validee")).map(enExistante));
  }
  const reserveDe = (id: number, sauf: string): AbsenceExistante[] => (reserveParPersonne.get(id) ?? []).filter((x) => x.id !== sauf);
  const cartes: CarteDemande[] = retenues
    .sort((a, b) => comparerDates(a.d, b.d))
    .map(({ d, pour }): CarteDemande => {
      const duree = calculerDuree(periodeDemande(d));
      const sType = typeDeduitSolde(d.type);
      const soldes = soldesParId.get(d.idCollaborateur);
      const actuel = sType === "cp" ? soldes?.cp : sType === "rtt" ? soldes?.rtt : null;
      const autres = (attenteParPersonne.get(d.idCollaborateur) ?? []).filter((x) => x.id !== d.id).map(enExistante);
      const previsionnel = sType && actuel !== null && actuel !== undefined ? soldePrevisionnel(actuel, autres, d.type as "CP" | "RTT") : null;
      const dele = pour ? delegations.find((x) => x.idDelegant === pour && x.idDelegataire === c.moi.id && delegationEnCours(x, c.dateRef)) : undefined;
      const i = noms.get(d.idCollaborateur);
      return {
        id: d.id, demandeur: { id: d.idCollaborateur, nom: i?.nom ?? "", prenom: i?.prenom ?? "", poste: i?.poste ?? "" },
        type: d.type, maladie: circuitRh(d.type), debut: d.debut, fin: d.fin, debutApresMidi: d.debutApresMidi, finAMidi: d.finAMidi, duree,
        solde: sType && actuel !== null && actuel !== undefined && previsionnel !== null
          ? { type: d.type as "CP" | "RTT", actuel, apres: Math.round((actuel - duree) * 10) / 10, insuffisant: duree > actuel } : null,
        commentaire: circuitRh(d.type) ? null : d.commentaire,
        envoyeeLe: d.envoyeeLe,
        managerInactif: managerInactif(personnes.get(d.idCollaborateur)!, personnes, c.dateRef),
        parDelegationDe: pour ? { nom: nom(noms.get(pour)), jusquau: dele?.dateFin ?? c.dateRef } : null,
        etapeTeletravail: d.type === "TELETRAVAIL" ? etapeTeletravail(d, valideurDemande(personnes.get(d.idCollaborateur)!, d, personnes, c.dateRef)) : null,
        alerteReserve: d.type === "RESERVE" ? alerteReserveCumul(periodeDemande(d), reserveDe(d.idCollaborateur, d.id)) : null,
        absentsMemesDates: absentsPendant(d),
      };
    });

  const recues = delegations.filter((x) => x.idDelegataire === c.moi.id && delegationEnCours(x, c.dateRef));
  const idsDel = recues.map((x) => x.idDelegant);
  const nomsDel = new Map((idsDel.length ? await c.depot.identites(idsDel) : []).map((i) => [i.id, i]));
  return {
    statut: "ok", cartes,
    remplacements: moi.profil === "RH_ADMIN" ? recues.map((x) => ({ pour: nom(nomsDel.get(x.idDelegant)), jusquau: x.dateFin })) : [],
    repli: [...repli],
  };
}

// ---------------------------------------------------------------------------
// Décision : valider, prendre en compte, refuser (RG-GTA-61, 74, 75, 76, 80, 81)
// ---------------------------------------------------------------------------

export interface SaisieDecision {
  id: unknown;
  action: unknown;
  motif?: unknown;
  commentaire?: unknown;
}

export type ReponseDecision =
  | { statut: "ok"; action: "valider" | "prendre_en_compte" | "refuser" | "accorder"; prenom: string; type: TypeAbsence; debut: DateIso; fin: DateIso; typeSolde: "CP" | "RTT" | null; solde: number | null; motif: string | null; resteAtraiter: number }
  | (Echec & { action?: "refuser_solde"; details?: { solde: number; duree: number } })
  | Refus;

export async function decider(c: ContexteAbs, saisie: SaisieDecision): Promise<ReponseDecision> {
  // 1. Rôle : un COLLABORATEUR (ou la vue collaborateur) n'a aucune décision à prendre
  if (!peutValider(c)) {
    if (idValide(saisie.id)) await c.depot.tracer(c.moi.id, libelleAuteur(c), saisie.id, "décision sans droit de valideur");
    return refuse;
  }
  if (!idValide(saisie.id)) return refuse;
  const actionDemandee = saisie.action === "refuser" ? "refuser" : saisie.action === "valider" || saisie.action === "prendre_en_compte" ? "valider" : null;
  if (!actionDemandee) return refuse;

  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const d = await c.depot.demande(saisie.id);
  if (!d || d.statut === "brouillon") return refuse;
  const demandeur = personnes.get(d.idCollaborateur);
  if (!demandeur) return refuse;

  // 2. Valideur recalculé maintenant ; droit de traiter (propre demande d'abord, RG-GTA-74)
  const v = valideurDemande(demandeur, d, personnes, c.dateRef);
  const delegations = await c.depot.delegations();
  const droit = droitDeTraiter(c.moi.id, d.idCollaborateur, v, delegations, personnes, c.dateRef);
  if (droit.droit === "aucun") {
    await c.depot.tracer(c.moi.id, libelleAuteur(c), d.id, droit.raison === "propre_demande" ? "traitement de sa propre demande" : "pas valideur");
    if (droit.raison === "propre_demande") return echec("propre_demande", M.propreDemande);
    // Ancien valideur (réimport, manager devenu inactif) : seul lui apprend qu'il ne l'est plus (RG-GTA-81)
    if (d.valideursConnus.includes(c.moi.id) && d.statut === "en_attente") return echec("plus_valideur", M.plusValideur);
    return refuse; // neutre : on ne dit pas si la demande existe (QR-23)
  }
  if (circuitRh(d.type) && !voitLaMaladie(c)) return refuse; // défense en profondeur (ANO-A-04 : y compris un RH_ADMIN en vue manager)

  // 3. Statut : « Refusée » et « Annulée » sont définitifs (RG-GTA-71)
  if (d.statut === "refusee" || d.statut === "annulee") {
    await c.depot.tracer(c.moi.id, libelleAuteur(c), d.id, `décision sur une demande ${d.statut}`);
    return echec("statut_definitif", M.statutDefinitif(d.statut === "refusee" ? "refusée" : "annulée"));
  }
  const [ident] = await c.depot.identites([d.idCollaborateur]);
  const prenom = ident?.prenom ?? "";

  const pourCompte = droit.droit === "delegataire" ? droit.pour : null;
  const delegation = droit.droit === "delegataire" ? droit.delegation : null;

  // 4. Action
  let action: "valider" | "prendre_en_compte" | "refuser";
  let motif: string | null = null;
  let commentaire: string | null = null;
  if (actionDemandee === "refuser") {
    if (circuitRh(d.type)) {
      await c.depot.tracer(c.moi.id, libelleAuteur(c), d.id, "refus d'un arrêt maladie");
      return echec("maladie_non_refusable", M.maladieNonRefusable);
    }
    action = "refuser";
    const m = typeof saisie.motif === "string" ? saisie.motif : "";
    if (!(MOTIFS_REFUS as readonly string[]).includes(m)) return echec("motif_manquant", M.motifManquant);
    motif = m as MotifRefus;
    commentaire = typeof saisie.commentaire === "string" ? saisie.commentaire.trim() : "";
    if (commentaire.length > MAX_COMMENTAIRE) return echec("commentaire_long", M.commentaireRefusLong);
    if (motif === "Autre motif" && commentaire === "") return echec("commentaire_manquant", M.commentaireManquant(prenom));
    if (commentaire === "") commentaire = null;
  } else {
    action = circuitRh(d.type) ? "prendre_en_compte" : "valider";
  }

  // RG-GTA-177 : télétravail en deux temps. Le manager donne le PREMIER accord, enregistré sans valider ; le RH donne le second (décision habituelle).
  if (actionDemandee === "valider" && d.type === "TELETRAVAIL" && etapeTeletravail(d, v) === 1) {
    const a = await c.depot.accorderTeletravail({ id: d.id, auteur: c.moi.id, auteurLibelle: libelleAuteur(c), pourCompte, delegation });
    if (!a.ok) {
      if (a.code === "deja_accorde" || a.code === "pas_en_attente") return echec("deja_traitee", M.dejaTraitee("une autre personne", "—"));
      if (a.code === "propre_demande") return echec("propre_demande", M.propreDemande);
      return refuse;
    }
    const apres = (await demandesAValider(c)) as DemandesAValider | Refus;
    return { statut: "ok", action: "accorder", prenom, type: d.type, debut: d.debut, fin: d.fin, typeSolde: null, solde: null, motif: null, resteAtraiter: apres.statut === "ok" ? apres.cartes.length : 0 };
  }
  const duree = calculerDuree(periodeDemande(d)); // recalculée (RG-GTA-75), jamais lue dans la demande ni dans le navigateur
  const r = await c.depot.decider({
    id: d.id, auteur: c.moi.id, auteurLibelle: libelleAuteur(c), action, duree, motif, commentaire, pourCompte, delegation,
  });
  if (!r.ok) {
    switch (r.code) {
      case "pas_en_attente": {
        const st = String(r.statut);
        if (st === "refusee" || st === "annulee") return echec("statut_definitif", M.statutDefinitif(st === "refusee" ? "refusée" : "annulée"));
        const [qui] = r.decide_par ? await c.depot.identites([Number(r.decide_par)]) : [];
        return echec("deja_traitee", M.dejaTraitee(qui ? nom(qui) : "une autre personne", r.decide_le ? dateHeureFr(String(r.decide_le)).replace(" à ", " à ") : "—"));
      }
      case "solde_insuffisant":
        return { ...echec("solde_insuffisant", M.soldeInsuffisantValidation(Number(r.solde ?? 0), duree)), action: "refuser_solde", details: { solde: Number(r.solde ?? 0), duree } };
      case "chevauchement":
        return echec("chevauchement", M.chevauchementValidation(prenom));
      case "propre_demande":
        return echec("propre_demande", M.propreDemande);
      case "maladie_non_refusable":
        return echec("maladie_non_refusable", M.maladieNonRefusable);
      case "motif_manquant":
        return echec("motif_manquant", M.motifManquant);
      case "commentaire_manquant":
        return echec("commentaire_manquant", M.commentaireManquant(prenom));
      default:
        return refuse;
    }
  }
  const restantes = (await demandesAValider(c)) as DemandesAValider | Refus;
  return {
    statut: "ok", action, prenom, type: d.type, debut: d.debut, fin: d.fin,
    typeSolde: r.solde_type ? (String(r.solde_type).toUpperCase() as "CP" | "RTT") : null,
    solde: typeof r.solde_apres === "number" ? r.solde_apres : null, motif,
    resteAtraiter: restantes.statut === "ok" ? restantes.cartes.length : 0,
  };
}

// ---------------------------------------------------------------------------
// Mes décisions (A-11)
// ---------------------------------------------------------------------------

export interface LigneDecision {
  id: string;
  demandeur: { id: number; nom: string; prenom: string };
  /** Le type est connu de celui qui a décidé : il l'a vu sur la carte (jamais une Maladie pour un manager). */
  type: TypeAbsence;
  debut: DateIso;
  fin: DateIso;
  duree: number;
  statut: "validee" | "refusee" | "annulee";
  maladie: boolean;
  motifRefus: string | null;
  decideLe: string | null;
  annulationOrigine: "auteur" | "rh" | "systeme" | null;
  pourCompteDe: string | null;
  /** Décision prise par mon délégataire à ma place (je suis le RH_ADMIN désigné) : son nom. */
  traiteePar: string | null;
}

/** Les demandes que j'ai traitées (y compris par délégation). Un manager n'y voit jamais de Maladie. */
export async function mesDecisions(c: ContexteAbs): Promise<{ statut: "ok"; lignes: LigneDecision[] } | Refus> {
  if (!peutValider(c)) return refuse;
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const brutes = (await c.depot.decisionsDe(c.moi.id)).filter((d) => voitLaMaladie(c) || !circuitRh(d.type));
  const ids = [...new Set([...brutes.map((d) => d.idCollaborateur), ...brutes.flatMap((d) => (d.decidePourCompteDe ? [d.decidePourCompteDe] : [])), ...brutes.flatMap((d) => (d.decidePar && d.decidePar !== c.moi.id ? [d.decidePar] : []))])];
  const noms = new Map((ids.length ? await c.depot.identites(ids) : []).map((i) => [i.id, i]));
  const lignes = brutes
    .filter((d) => d.statut === "validee" || d.statut === "refusee" || d.statut === "annulee")
    .sort((a, b) => (b.decideLe ?? "").localeCompare(a.decideLe ?? ""))
    .map((d): LigneDecision => {
      const i = noms.get(d.idCollaborateur);
      return {
        id: d.id, demandeur: { id: d.idCollaborateur, nom: i?.nom ?? "", prenom: i?.prenom ?? "" }, type: d.type, debut: d.debut, fin: d.fin,
        duree: d.duree ?? calculerDuree(periodeDemande(d)), statut: d.statut as "validee" | "refusee" | "annulee", maladie: circuitRh(d.type),
        motifRefus: d.statut === "refusee" ? d.motifRefus : null, decideLe: d.decideLe, annulationOrigine: d.annulationOrigine,
        pourCompteDe: d.decidePar === c.moi.id && d.decidePourCompteDe ? nom(noms.get(d.decidePourCompteDe)) : null,
        // ANO-A-02 : le désigné retrouve ici ce que son délégataire a traité POUR SON COMPTE (RG-GTA-80 point 7)
        traiteePar: d.decidePar && d.decidePar !== c.moi.id ? nom(noms.get(d.decidePar)) : null,
      };
    });
  return { statut: "ok", lignes };
}

// ---------------------------------------------------------------------------
// Agenda de l'équipe (A-09, RG-GTA-85) et bloc « Absences » d'une fiche (A-10, A-14)
// ---------------------------------------------------------------------------

/** Ce qu'une vue d'équipe reçoit : le TYPE de l'absence et des dates (RG-GTA-85 modifiée, D-151). Jamais pièce jointe, commentaire ni champs médicaux. */
export interface CreneauPartage {
  idCollaborateur: number;
  nom: string;
  prenom: string;
  debut: DateIso;
  fin: DateIso;
  debutApresMidi: boolean;
  finAMidi: boolean;
  libelle: string;
  /** Pour ses propres absences seulement (« Mon agenda ») : le type, c'est ma donnée. */
  mien?: { type: TypeAbsence };
}

export interface Agenda {
  statut: "ok";
  creneaux: CreneauPartage[];
  /** « Mon agenda » (COLLABORATEUR, ou vue collaborateur) ou « Agenda de l'équipe ». */
  perimetre: "equipe" | "moi";
}

/** Ids de la ligne hiérarchique ACTIVE d'un manager (D-006, D-032) : traverse les inactifs, n'inclut jamais un inactif. */
export function ligne(idManager: number, personnes: Map<number, PersonneAbs>, jour: DateIso): Set<number> {
  const enfants = new Map<number, PersonneAbs[]>();
  for (const p of personnes.values()) {
    if (p.idManager === null || p.idManager === p.id) continue;
    enfants.set(p.idManager, [...(enfants.get(p.idManager) ?? []), p]);
  }
  const res = new Set<number>();
  const vus = new Set<number>([idManager]);
  const pile = [idManager];
  while (pile.length) {
    const cur = pile.pop()!;
    for (const e of enfants.get(cur) ?? []) {
      if (vus.has(e.id)) continue;
      vus.add(e.id);
      if (estActifLe(e, jour)) res.add(e.id);
      pile.push(e.id);
    }
  }
  return res;
}

export function periodeAgenda(entree: unknown, dateRef: DateIso): { du: DateIso; au: DateIso } {
  // Semaine du lundi au dimanche contenant la date demandée (aujourd'hui par défaut ou si la valeur est illisible)
  const base = estDateIso(entree) && dansBornes(entree) ? entree : dateRef;
  const jour = ((new Date(`${base}T00:00:00Z`).getUTCDay() + 6) % 7);
  const lundi = ajouterJours(base, -jour);
  return { du: lundi, au: ajouterJours(lundi, 6) };
}

export async function agenda(c: ContexteAbs, semaineDu: unknown): Promise<Agenda | Refus> {
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const { du, au } = periodeAgenda(semaineDu, c.dateRef);
  const equipe = c.moi.profil !== "COLLABORATEUR" && c.vue !== "collaborateur";
  let ids: number[] | null;
  if (!equipe) ids = [c.moi.id];
  else if (c.moi.profil === "RH_ADMIN" && c.vue === "rh") ids = null;
  else {
    const l = ligne(c.moi.id, personnes, c.dateRef);
    l.add(c.moi.id);
    ids = [...l];
  }
  const brutes = await c.depot.valideesDans(ids, du, au);
  const actifs = (id: number) => id === c.moi.id || (personnes.get(id) !== undefined && estActifLe(personnes.get(id)!, c.dateRef));
  const retenues = brutes.filter((d) => d.statut === "validee" && actifs(d.idCollaborateur));
  const noms = new Map((retenues.length ? await c.depot.identites([...new Set(retenues.map((d) => d.idCollaborateur))]) : []).map((i) => [i.id, i]));
  const creneaux = retenues.map((d): CreneauPartage => {
    const i = noms.get(d.idCollaborateur);
    // Liste blanche : le type (libellé) et des dates (D-151) ; jamais le commentaire ni le motif.
    const base: CreneauPartage = {
      idCollaborateur: d.idCollaborateur, nom: i?.nom ?? "", prenom: i?.prenom ?? "", debut: d.debut, fin: d.fin,
      debutApresMidi: d.debutApresMidi, finAMidi: d.finAMidi, libelle: libelleVuePartagee(d.type),
    };
    return d.idCollaborateur === c.moi.id ? { ...base, mien: { type: d.type } } : base;
  });
  creneaux.sort((a, b) => a.debut.localeCompare(b.debut) || a.nom.localeCompare(b.nom, "fr"));
  return { statut: "ok", creneaux, perimetre: equipe ? "equipe" : "moi" };
}

/** Bloc « Absences » de la fiche d'un collaborateur (le périmètre de la fiche a déjà été contrôlé par lireFiche). */
export type BlocAbsences =
  | {
      /** Manager : type, dates, durée ; ni commentaire, ni motif, ni pièce jointe (D-151). */
      genre: "partage";
      soldes: { cp: number | null; rtt: number | null } | null;
      lignes: { debut: DateIso; fin: DateIso; debutApresMidi: boolean; finAMidi: boolean; duree: number; libelle: string }[];
    }
  | {
      /** RH_ADMIN (ou la personne elle-même) : type, statut, décideur, motifs. */
      genre: "complet";
      moi: boolean;
      lignes: (LigneMesAbsences & { commentaire: string | null; commentaireRefus: string | null })[];
    };

export async function absencesDeLaFiche(c: ContexteAbs, idCible: number, soldes: { cp: number | null; rtt: number | null }): Promise<BlocAbsences | null> {
  const personnes = mapPersonnes(await c.depot.personnes());
  const cible = personnes.get(idCible);
  if (!cible) return null;
  // ANO-A-07 : défense en profondeur, le périmètre est revérifié ICI (la page l'a déjà fait, mais la fonction ne s'y fie pas)
  const soi = idCible === c.moi.id;
  const rhVue = c.moi.profil === "RH_ADMIN" && c.vue === "rh";
  if (!soi && !rhVue) {
    if (c.moi.profil === "COLLABORATEUR" || c.vue !== "manager" || !ligne(c.moi.id, personnes, c.dateRef).has(idCible)) return null;
  }
  if (await balayerPersonne(c, personnes, idCible)) { /* RG-GTA-82 : les demandes lues ci-dessous tiennent compte de l'annulation */ }
  if (idCible === c.moi.id || (c.moi.profil === "RH_ADMIN" && c.vue === "rh")) {
    const demandes = (await c.depot.demandesDe(idCible)).filter((d) => d.statut !== "brouillon" || idCible === c.moi.id);
    const visibles = demandes.filter((d) => dansHistorique12Mois(d.fin, c.dateRef));
    const lignes = await enrichirMesLignes({ ...c, moi: { ...c.moi, id: idCible } }, visibles, personnes, soldes);
    return {
      genre: "complet", moi: idCible === c.moi.id,
      lignes: lignes.map((l, i) => ({ ...l, chez: idCible === c.moi.id ? l.chez : null, commentaire: visibles[i].commentaire, commentaireRefus: visibles[i].commentaireRefus })).sort((a, b) => b.debut.localeCompare(a.debut)),
    };
  }
  // Manager : absences validées de la ligne, avec leur type (D-151) ; ni commentaire ni motif.
  const validees = (await c.depot.demandesDe(idCible)).filter((d) => d.statut === "validee" && dansHistorique12Mois(d.fin, c.dateRef));
  return {
    genre: "partage", soldes,
    lignes: validees
      .map((d) => ({ debut: d.debut, fin: d.fin, debutApresMidi: d.debutApresMidi, finAMidi: d.finAMidi, duree: d.duree ?? calculerDuree(periodeDemande(d)), libelle: libelleVuePartagee(d.type) }))
      .sort((a, b) => b.debut.localeCompare(a.debut)),
  };
}

/** Journal d'une demande : RH_ADMIN actif, vue RH (ABS-19). Aucun commentaire du collaborateur. */
export async function journalDemande(c: ContexteAbs, idDemande: unknown): Promise<{ statut: "ok"; lignes: LigneJournalVue[] } | Refus> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh" || !idValide(idDemande)) return refuse;
  const d = await c.depot.demande(idDemande);
  if (!d || d.statut === "brouillon") return refuse;
  const lignes = await c.depot.journalDe(d.id);
  const ids = [...new Set(lignes.flatMap((l) => (l.pourCompteDe ? [l.pourCompteDe] : [])))];
  const noms = new Map((ids.length ? await c.depot.identites(ids) : []).map((i) => [i.id, i]));
  return { statut: "ok", lignes: lignes.map((l) => vueJournal(l, noms)) };
}

// ---------------------------------------------------------------------------
// Délégation (A-13, RG-GTA-80)
// ---------------------------------------------------------------------------

export interface LigneDelegation {
  id: string;
  delegataire: { id: number; nom: string; prenom: string };
  debut: DateIso;
  fin: DateIso;
  etat: "en_cours" | "a_venir" | "terminee" | "revoquee";
  creeLe: string;
}

export interface EcranDelegation {
  statut: "ok";
  services: string[];
  actuelle: LigneDelegation | null;
  historique: LigneDelegation[];
  candidats: { id: number; nom: string; prenom: string }[];
}

/** Écran de délégation : réservé au RH_ADMIN désigné (table fixe), pour lui-même. */
export async function ecranDelegation(c: ContexteAbs): Promise<EcranDelegation | Refus> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh" || !estDesigne(c.moi.id)) return refuse;
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const toutes = (await c.depot.delegations()).filter((d) => d.idDelegant === c.moi.id);
  const candidatsIds = delegatairesPossibles(c.moi.id, personnes, c.dateRef);
  const noms = new Map((await c.depot.identites([...new Set([...candidatsIds, ...toutes.map((d) => d.idDelegataire)])])).map((i) => [i.id, i]));
  const vue = (d: DelegationAbs): LigneDelegation => ({
    id: d.id, delegataire: { id: d.idDelegataire, nom: noms.get(d.idDelegataire)?.nom ?? "", prenom: noms.get(d.idDelegataire)?.prenom ?? "" },
    debut: d.dateDebut, fin: d.dateFin, creeLe: "",
    etat: d.revoqueeLe ? "revoquee" : d.dateFin < c.dateRef ? "terminee" : d.dateDebut > c.dateRef ? "a_venir" : "en_cours",
  });
  const lignes = toutes.map(vue);
  const actuelle = lignes.find((l) => l.etat === "en_cours" || l.etat === "a_venir") ?? null;
  return {
    statut: "ok", services: servicesDe(c.moi.id), actuelle,
    historique: lignes.filter((l) => l !== actuelle).sort((a, b) => b.debut.localeCompare(a.debut)),
    candidats: candidatsIds.map((id) => ({ id, nom: noms.get(id)?.nom ?? "", prenom: noms.get(id)?.prenom ?? "" })),
  };
}

export async function creerDelegation(c: ContexteAbs, saisie: { delegataire: unknown; debut: unknown; fin: unknown }): Promise<{ statut: "ok"; message: string } | Echec | Refus> {
  // Seul le désigné crée une délégation, POUR LUI-MÊME : le délégant n'est jamais lu dans la saisie (CT-ABS-28)
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh" || !estDesigne(c.moi.id)) {
    await c.depot.tracer(c.moi.id, libelleAuteur(c), null, "délégation sans être désigné");
    return refuse;
  }
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const idDeleg = typeof saisie.delegataire === "number" ? saisie.delegataire : typeof saisie.delegataire === "string" && /^\d{1,9}$/.test(saisie.delegataire) ? Number(saisie.delegataire) : 0;
  if (!idDeleg) return echec("delegataire_manquant", M.delegataireManquant);
  if (!estDateIso(saisie.debut) || !estDateIso(saisie.fin)) return echec("dates_manquantes", M.datesDelegationManquantes);
  if (saisie.fin < saisie.debut) return echec("fin_avant_debut", M.finDelegationAvantDebut);
  if (saisie.fin > DATE_MAX) return echec("fin_trop_tard", M.finDelegationTrop);
  if (!delegatairesPossibles(c.moi.id, personnes, c.dateRef).includes(idDeleg) || JAMAIS_DELEGATAIRE.includes(idDeleg)) {
    await c.depot.tracer(c.moi.id, libelleAuteur(c), null, "délégataire non autorisé");
    return echec("delegataire_invalide", M.delegataireInvalide);
  }
  const r = await c.depot.creerDelegation({ delegant: c.moi.id, delegataire: idDeleg, debut: saisie.debut, fin: saisie.fin, auteurLibelle: libelleAuteur(c) });
  const [i] = await c.depot.identites([idDeleg]);
  if (!r.ok) {
    if (r.code === "deja_active") {
      const [ex] = await c.depot.identites([Number(r.id_delegataire)]);
      return echec("deja_active", M.delegationExistante(nom(ex), String(r.fin)));
    }
    return refuse;
  }
  return { statut: "ok", message: M.delegationCreee(nom(i), saisie.debut, saisie.fin) };
}

export async function revoquerDelegation(c: ContexteAbs, id: unknown): Promise<{ statut: "ok"; message: string } | Refus> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh" || !estDesigne(c.moi.id) || !idValide(id)) return refuse;
  const r = await c.depot.revoquerDelegation({ id, auteur: c.moi.id, auteurLibelle: libelleAuteur(c) });
  return r.ok ? { statut: "ok", message: M.delegationRevoquee } : refuse;
}

/** Remplacements en cours pour un RH_ADMIN délégataire : bannière d'accueil (A-13 §12.3). */
export async function remplacementsEnCours(c: ContexteAbs): Promise<BanniereDelegation[]> {
  if (c.moi.profil !== "RH_ADMIN") return [];
  const recues = (await c.depot.delegations()).filter((d) => d.idDelegataire === c.moi.id && delegationEnCours(d, c.dateRef));
  if (!recues.length) return [];
  const personnes = mapPersonnes(await c.depot.personnes());
  if (!estRhActif(personnes.get(c.moi.id), c.dateRef)) return [];
  const noms = new Map((await c.depot.identites(recues.map((d) => d.idDelegant))).map((i) => [i.id, i]));
  return recues.map((d) => ({ pour: nom(noms.get(d.idDelegant)), jusquau: d.dateFin }));
}
const estRhActif = (p: PersonneAbs | undefined, jour: DateIso) => p !== undefined && p.profil === "RH_ADMIN" && estActifLe(p, jour);

/** Nombre de demandes à valider (pastille du menu) : calculé par le serveur, sans le détail. */
export async function compterAValider(c: ContexteAbs): Promise<number> {
  const r = await demandesAValider(c);
  return r.statut === "ok" ? r.cartes.length : 0;
}

// ---------------------------------------------------------------------------
// Accueil (A-01) : soldes, demandes à valider, remplacements
// ---------------------------------------------------------------------------

export interface ResumeAccueil {
  statut: "ok";
  contrat: string;
  soldes: { cp: number | null; rtt: number | null };
  /** null : la personne ne valide rien (COLLABORATEUR ou vue collaborateur). */
  aValider: number | null;
  remplacements: BanniereDelegation[];
  designe: boolean;
  /** RG-GTA-166 : arrêts maladie à vérifier (48 h ou plus), pour le RH seulement ; null ailleurs. */
  arretsAVerifier: number | null;
  /** D-225 : s'il n'y a qu'un seul arrêt à vérifier, son identifiant opaque (la tâche d'accueil ouvre directement cette demande) ; jamais un nom. */
  arretAVerifierId?: string | null;
  /** D-168 : arrêts maladie continus de plus de 184 jours, en cours, pour le RH seulement ; null ailleurs. */
  arretsEnAnomalie: number | null;
  /** RG-GTA-175 : congés de paternité non accolés au congé de naissance, pour le RH seulement ; null ailleurs. */
  paternitesNonAccolees: number | null;
  /** RG-GTA-183 : demandes à valider en attente depuis 7 jours ou plus (relance du valideur) ; null si la personne ne valide rien. Nombre seul, jamais un nom. */
  enRetard?: number | null;
}

export async function resumeAccueil(c: ContexteAbs): Promise<ResumeAccueil | Refus> {
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const soldes = await c.depot.soldes(c.moi.id);
  let aValider: number | null = null;
  let enRetard: number | null = null;
  let remplacements: BanniereDelegation[] = [];
  if (peutValider(c)) {
    const r = await demandesAValider(c);
    if (r.statut === "ok") {
      aValider = r.cartes.length;
      enRetard = r.cartes.filter((k) => relanceValideurDue(k.envoyeeLe, c.dateRef)).length;
      remplacements = r.remplacements;
    }
  }
  return { statut: "ok", contrat: moi.typeContrat, soldes, aValider, remplacements, designe: c.moi.profil === "RH_ADMIN" && c.vue === "rh" && estDesigne(c.moi.id), enRetard, arretsAVerifier: await nombreArretsAVerifier(c), arretAVerifierId: await idArretUniqueAVerifier(c), arretsEnAnomalie: await nombreArretsEnAnomalie(c), paternitesNonAccolees: await nombrePaternitesNonAccolees(c) };
}

// ---------------------------------------------------------------------------
// Fil « Jules te rappelle » de l'accueil collaborateur (A-01, A-06, QD-09, RJ-01)
// ---------------------------------------------------------------------------

export interface RappelCollab {
  genre: "attente" | "validee" | "refusee";
  idDemande: string;
  debut: DateIso;
  fin: DateIso;
  /** Pour « en attente » : nom complet du manager ; null : « le service RH ». */
  valideur: string | null;
  /** Pour une décision : prénom de la personne qui a décidé ; null : « le service RH ». */
  decideur: string | null;
  /** Arrêt pris en compte par le service RH : formule neutre, le type n'est jamais écrit (RJ-06). */
  priseEnCompte: boolean;
}

/** Une décision reste dans le fil 7 jours au plus après sa date (QD-09), calculée à la volée : rien n'est mémorisé (RJ-01). */
export const DELAI_RAPPEL_DECISION_JOURS = 7;

const jourParis = (iso: string): DateIso =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
const ecartJours = (a: DateIso, b: DateIso) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 86400000);

/**
 * Rappels de MES demandes (jamais celles d'un autre) : en attente, puis décisions de moins de 7 jours. Le serveur lit la personne
 * connectée dans le contexte ; aucun identifiant ne vient du navigateur. Ni motif de refus, ni type d'absence dans le résultat.
 */
export async function rappelsCollaborateur(c: ContexteAbs): Promise<{ statut: "ok"; rappels: RappelCollab[] } | Refus> {
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const demandes = await c.depot.demandesDe(c.moi.id);
  const retenues = demandes.filter((d) => {
    if (d.statut === "en_attente") return true;
    if (d.statut !== "validee" && d.statut !== "refusee") return false;
    if (d.indisponibilite || !d.decideLe) return false; // validation automatique (« Autre » du freelance) : pas de décision à annoncer
    const ecart = ecartJours(jourParis(d.decideLe), c.dateRef);
    return ecart >= 0 && ecart <= DELAI_RAPPEL_DECISION_JOURS;
  });
  if (!retenues.length) return { statut: "ok", rappels: [] };
  const ids = new Set<number>();
  const valideurs = new Map<string, Valideur>();
  for (const d of retenues) {
    if (d.statut === "en_attente") {
      const v = valideurDemande(moi, d, personnes, c.dateRef);
      valideurs.set(d.id, v);
      if (v.via === "manager") ids.add(v.ids[0]);
    } else if (d.decidePar) ids.add(d.decidePar);
  }
  const noms = new Map((ids.size ? await c.depot.identites([...ids]) : []).map((i) => [i.id, i]));
  const rappels = retenues.map((d): RappelCollab => {
    const v = valideurs.get(d.id);
    // Décision du service RH (arrêt, décision pour compte, personne RH autre que le manager) : jamais le nom de la personne (QM-02)
    const parRh = circuitRh(d.type) || d.decidePourCompteDe !== null || (!!d.decidePar && personnes.get(d.decidePar)?.profil === "RH_ADMIN" && d.decidePar !== moi.idManager);
    return {
      genre: d.statut === "en_attente" ? "attente" : d.statut === "validee" ? "validee" : "refusee",
      idDemande: d.id, debut: d.debut, fin: d.fin,
      valideur: v ? libelleValideur(v, noms).nomComplet : null,
      decideur: d.decidePar && !parRh ? noms.get(d.decidePar)?.prenom ?? null : null,
      priseEnCompte: d.statut === "validee" && circuitRh(d.type),
    };
  });
  const decide = new Map(retenues.map((d) => [d.id, d.decideLe ?? ""]));
  rappels.sort((a, b) => (a.genre === "attente" ? 0 : 1) - (b.genre === "attente" ? 0 : 1) || (decide.get(b.idDemande) ?? "").localeCompare(decide.get(a.idDemande) ?? "") || a.debut.localeCompare(b.debut));
  return { statut: "ok", rappels: rappels.slice(0, 3) };
}

// ---------------------------------------------------------------------------
// Pièce jointe de l'arrêt maladie (RG-GTA-166, D-151) : dépôt par la personne, lecture et vérification par le RH, jamais le manager
// ---------------------------------------------------------------------------

/** Demande Maladie En attente ou Validée dont la personne est le demandeur (dépôt) ; sinon null. */
async function demandeArret(c: ContexteAbs, idDemande: unknown): Promise<DemandeLigne | null> {
  if (!idValide(idDemande)) return null;
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return null;
  const d = await c.depot.demande(idDemande);
  if (!d || d.type !== "Maladie" || (d.statut !== "en_attente" && d.statut !== "validee")) return null;
  return d;
}

const MESSAGES_FICHIER = { extension: M.arretFichierExtension, vide: M.arretFichierVide, taille: M.arretFichierTaille, contenu: M.arretFichierContenu } as const;

/** La personne dépose son arrêt : sa propre demande Maladie seulement, en vue collaborateur ; le type du fichier vient de son contenu. */
export async function deposerArretMaladie(c: ContexteAbs, idDemande: unknown, nom: string, octets: Uint8Array): Promise<{ statut: "ok" } | Echec | Refus> {
  if (!peutPoser(c)) return refuse;
  const d = await demandeArret(c, idDemande);
  if (!d || d.idCollaborateur !== c.moi.id) return refuse;
  const ctl = controlerFichierArret(nom, octets);
  if (ctl.code !== "ok" || !ctl.mime) return echec(`arret_fichier_${ctl.code}`, MESSAGES_FICHIER[ctl.code === "ok" ? "contenu" : ctl.code]);
  const ok = await c.depot.deposerArret({ idDemande: d.id, nom, octets, mime: ctl.mime });
  return ok ? { statut: "ok" } : refuse;
}

/** Adresse temporaire (60 secondes) : la personne pour SA demande, ou un RH_ADMIN actif en vue RH. Jamais un manager. */
export async function adresseArretMaladie(c: ContexteAbs, idDemande: unknown): Promise<{ statut: "ok"; url: string } | Refus> {
  const d = await demandeArret(c, idDemande);
  if (!d) return refuse;
  const soi = d.idCollaborateur === c.moi.id;
  const rh = c.moi.profil === "RH_ADMIN" && c.vue === "rh";
  if (!soi && !rh) {
    await c.depot.tracer(c.moi.id, libelleAuteur(c), null, "lecture refusée");
    return refuse;
  }
  const url = await c.depot.adresseArret(d.id);
  return url ? { statut: "ok", url } : refuse;
}

/** Le RH marque l'arrêt vérifié (jamais le sien, jamais un manager ni un collaborateur). */
export async function verifierArretMaladie(c: ContexteAbs, idDemande: unknown): Promise<{ statut: "ok" } | Refus> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh") return refuse;
  const d = await demandeArret(c, idDemande);
  if (!d || d.idCollaborateur === c.moi.id) return refuse;
  return (await c.depot.verifierArret(d.id, c.moi.id)) ? { statut: "ok" } : refuse;
}

/** Nombre d'arrêts « à vérifier » (48 h ou plus, non vérifiés) pour ce RH : ceux dont il est le RH désigné ou le délégataire (RG-GTA-166). */
export async function nombreArretsAVerifier(c: ContexteAbs): Promise<number | null> {
  const ids = await idsArretsAVerifier(c);
  return ids === null ? null : ids.length;
}
/** D-225 : l'identifiant de l'arrêt à vérifier quand il n'y en a qu'un seul, sinon null (la tâche d'accueil ouvre alors la liste). */
export async function idArretUniqueAVerifier(c: ContexteAbs): Promise<string | null> {
  const ids = await idsArretsAVerifier(c);
  return ids && ids.length === 1 ? ids[0] : null;
}
/** D-390 : file RH des arrêts à vérifier (nom, date d'envoi, justificatif reçu ou non), pour agir sans annuler l'absence. RH désigné ou délégataire seulement. */
export interface LigneArretAVerifier { id: string; personne: string; envoyeeLe: string | null; depose: boolean }
export async function arretsAVerifierListe(c: ContexteAbs): Promise<LigneArretAVerifier[] | null> {
  const ids = await idsArretsAVerifier(c);
  if (ids === null) return null;
  if (ids.length === 0) return [];
  const brut = await c.depot.arretsNonVerifies();
  const lignes = brut.filter((a) => ids.includes(a.id));
  const noms = new Map((await c.depot.identites([...new Set(lignes.map((a) => a.idCollaborateur))])).map((i) => [i.id, i]));
  return Promise.all(lignes.map(async (a) => ({
    id: a.id, personne: nom(noms.get(a.idCollaborateur)) || "Collaborateur", envoyeeLe: a.envoyeeLe, depose: Boolean((await c.depot.arretFichierDe(a.id))?.nom),
  })));
}
async function idsArretsAVerifier(c: ContexteAbs): Promise<string[] | null> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh") return null;
  const personnes = mapPersonnes(await c.depot.personnes());
  const maintenant = new Date(c.maintenant ?? Date.now());
  const ids: string[] = [];
  for (const a of await c.depot.arretsNonVerifies()) {
    if (!arretAVerifier({ envoyeeLe: a.envoyeeLe, verifieLe: null }, maintenant)) continue;
    const p = personnes.get(a.idCollaborateur);
    if (!p || a.idCollaborateur === c.moi.id) continue;
    const v = calculerValideur(p, "Maladie", personnes, c.dateRef, true);
    if (v.ids.includes(c.moi.id)) ids.push(a.id);
  }
  return ids;
}

// ---------------------------------------------------------------------------
// Régularisation d'une absence passée par un RH (RG-GTA-167, D-150) : depuis la fiche du collaborateur
// ---------------------------------------------------------------------------

export interface SaisieRegularisation {
  /** La personne concernée : un CHOIX du RH, jamais un droit (le droit vient du rôle relu ici). */
  idCollaborateur: unknown;
  type: unknown;
  debut: unknown;
  fin: unknown;
  debutApresMidi: unknown;
  finAMidi: unknown;
  motif: unknown;
}

export type ReponseRegularisation = { statut: "ok"; id: string; prenom: string; typeSolde: "cp" | "rtt" | null; solde: number | null } | Echec | Refus;

/** Un RH_ADMIN actif en vue RH régularise une absence PASSÉE d'une autre personne ; jamais la sienne, jamais un manager ni un collaborateur. */
export async function regulariserAbsence(c: ContexteAbs, saisie: SaisieRegularisation): Promise<ReponseRegularisation> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh") return refuse;
  const idCible = typeof saisie.idCollaborateur === "number" && Number.isInteger(saisie.idCollaborateur) ? saisie.idCollaborateur : Number(saisie.idCollaborateur);
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  const cible = Number.isInteger(idCible) ? personnes.get(idCible) : undefined;
  if (!moi || !estActifLe(moi, c.dateRef) || !cible || cible.id === c.moi.id) return refuse;
  const entree = {
    type: (typeof saisie.type === "string" ? saisie.type : "") as TypeAbsence | "",
    debut: texte(saisie.debut), fin: texte(saisie.fin), debutApresMidi: bool(saisie.debutApresMidi), finAMidi: bool(saisie.finAMidi),
    motif: texte(saisie.motif),
  };
  const [demandes, soldes] = await Promise.all([c.depot.demandesDe(cible.id), c.depot.soldes(cible.id)]);
  const existantes = demandes.filter((d) => d.statut === "en_attente" || d.statut === "validee").map(enExistante);
  const r = controlerRegularisation(entree, { typeContrat: cible.typeContrat, dateEmbauche: cible.dateEmbauche, dateFinContrat: cible.dateFin, aujourdhui: c.dateRef, existantes, soldes });
  if (!r.ok) return echec(r.code, r.message);
  const type = entree.type as TypeAbsence;
  const rpc = await c.depot.regulariser({
    idCollaborateur: cible.id, auteur: c.moi.id, auteurLibelle: libelleAuteur(c), type, debut: entree.debut, fin: entree.fin,
    debutApresMidi: entree.debutApresMidi, finAMidi: entree.finAMidi, duree: r.duree, motif: entree.motif.trim(), // durée calculée ici, jamais lue du navigateur
  });
  if (!rpc.ok) {
    if (rpc.code === "chevauchement") {
      const k = rpc.conflit as { debut: string; fin: string; statut: string } | undefined;
      return echec("chevauchement", M.chevauchement(k?.debut ?? entree.debut, k?.fin ?? entree.fin, k?.statut === "validee" ? "Validée" : "En attente"));
    }
    if (rpc.code === "solde_insuffisant") return echec("solde_insuffisant", M.regulSoldeInsuffisant((typeDeduitSolde(type) ?? "").toUpperCase(), Number(rpc.solde ?? 0)));
    if (rpc.code === "motif_manquant") return echec("regul_motif_manquant", M.regulMotifManquant);
    if (rpc.code === "type_non_regularisable") return echec("regul_type_interdit", M.regulTypeInterdit);
    return refuse;
  }
  const typeSolde = rpc.solde_type === "cp" || rpc.solde_type === "rtt" ? rpc.solde_type : null;
  return { statut: "ok", id: String(rpc.id), prenom: (await c.depot.identites([cible.id]))[0]?.prenom ?? "", typeSolde, solde: rpc.solde_apres === null || rpc.solde_apres === undefined ? null : Number(rpc.solde_apres) };
}

// ---------------------------------------------------------------------------
// Arrêt maladie de plus de 184 jours : anomalie signalée au RH (D-168) ; ne bloque rien, un arrêt ne se refuse jamais
// ---------------------------------------------------------------------------

/** Jours continus de l'arrêt de cette demande si > 184, sinon null. Lecture des périodes de LA personne seulement. */
async function anomalieDe(c: ContexteAbs, d: DemandeLigne): Promise<{ jours: number } | null> {
  const memes = (await c.depot.demandesDe(d.idCollaborateur)).filter((x) => x.type === "Maladie" && (x.statut === "en_attente" || x.statut === "validee"));
  const jours = joursArretContinu(memes, { debut: d.debut, fin: d.fin });
  return arretEnAnomalie(jours) ? { jours } : null;
}

/** Nombre de personnes dont l'arrêt EN COURS dépasse 184 jours continus, pour ce RH (désigné ou délégataire) seulement. */
export async function nombreArretsEnAnomalie(c: ContexteAbs): Promise<number | null> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh") return null;
  const personnes = mapPersonnes(await c.depot.personnes());
  const parPersonne = new Map<number, { debut: DateIso; fin: DateIso }[]>();
  for (const a of await c.depot.arretsMaladie()) parPersonne.set(a.idCollaborateur, [...(parPersonne.get(a.idCollaborateur) ?? []), { debut: a.debut, fin: a.fin }]);
  let n = 0;
  for (const [id, periodes] of parPersonne) {
    const p = personnes.get(id);
    if (!p || id === c.moi.id) continue;
    const enCours = periodes.filter((x) => x.fin >= c.dateRef);
    if (!enCours.length || !enCours.some((x) => arretEnAnomalie(joursArretContinu(periodes, x)))) continue;
    if (calculerValideur(p, "Maladie", personnes, c.dateRef, true).ids.includes(c.moi.id)) n++;
  }
  return n;
}

// ---------------------------------------------------------------------------
// Paternité non accolée au congé de naissance : anomalie signalée au RH (RG-GTA-175) ; ne bloque rien
// ---------------------------------------------------------------------------

/** Id de la paternité non accolée de cette personne (la première), ou null. Lecture des périodes de LA personne seulement. */
async function paterniteNonAccoleeDe(c: ContexteAbs, idPersonne: number): Promise<string | null> {
  const demandes = (await c.depot.demandesDe(idPersonne)).filter((x) => (x.type === "PATERNITE" || x.type === "NAISSANCE_ADOPTION") && (x.statut === "en_attente" || x.statut === "validee"));
  return paterniteNonAccolee(demandes);
}

/** Nombre de personnes dont la paternité n'est pas accolée à la naissance, pour ce RH (désigné ou délégataire) seulement. */
export async function nombrePaternitesNonAccolees(c: ContexteAbs): Promise<number | null> {
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh") return null;
  const personnes = mapPersonnes(await c.depot.personnes());
  const parPersonne = new Map<number, { id: string; type: TypeAbsence; debut: DateIso; fin: DateIso }[]>();
  for (const a of await c.depot.periodesPaternite()) parPersonne.set(a.idCollaborateur, [...(parPersonne.get(a.idCollaborateur) ?? []), a]);
  let n = 0;
  for (const [id, periodes] of parPersonne) {
    const p = personnes.get(id);
    if (!p || id === c.moi.id || paterniteNonAccolee(periodes) === null) continue;
    if (calculerValideur(p, "PATERNITE", personnes, c.dateRef, true).ids.includes(c.moi.id) || calculerValideur(p, "Maladie", personnes, c.dateRef, true).ids.includes(c.moi.id)) n++;
  }
  return n;
}

// ---------------------------------------------------------------------------
// Régularisations saisies par le RH (RG-GTA-186) : enregistrement tracé, aucun solde touché
// ---------------------------------------------------------------------------

export interface DonneesRegularisationsRh {
  statut: "ok";
  personnes: { id: number; prenom: string; nom: string }[];
  lignes: (LigneRegularisationRh & { prenom: string; nom: string })[];
}
export interface SaisieRegularisationRh { idCollaborateur: unknown; code: unknown; dateEffet: unknown; valeur: unknown; motif: unknown }
export type ReponseRegularisationRh = { statut: "ok"; id: string; prenom: string } | Echec | Refus;

/** Réservé au RH_ADMIN actif en vue RH (jamais un manager, un collaborateur, ni un RH en vue réduite). */
const peutRegulariserRh = (c: ContexteAbs) => c.moi.profil === "RH_ADMIN" && c.vue === "rh";

export async function donneesRegularisationsRh(c: ContexteAbs): Promise<DonneesRegularisationsRh | Refus> {
  if (!peutRegulariserRh(c)) return refuse;
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const lignes = await c.depot.regularisationsRh(50);
  const ids = [...new Set([...personnes.values()].filter((p) => estActifLe(p, c.dateRef) && p.id !== c.moi.id).map((p) => p.id).concat(lignes.map((l) => l.idCollaborateur)))];
  const noms = new Map((await c.depot.identites(ids)).map((i) => [i.id, i]));
  const actifs = [...personnes.values()].filter((p) => estActifLe(p, c.dateRef) && p.id !== c.moi.id).map((p) => noms.get(p.id)).filter((i): i is Identite => Boolean(i));
  return {
    statut: "ok",
    personnes: actifs.map((i) => ({ id: i.id, prenom: i.prenom, nom: i.nom })).sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
    lignes: lignes.map((l) => ({ ...l, prenom: noms.get(l.idCollaborateur)?.prenom ?? "", nom: noms.get(l.idCollaborateur)?.nom ?? "" })),
  };
}

export async function enregistrerRegularisationRh(c: ContexteAbs, saisie: SaisieRegularisationRh): Promise<ReponseRegularisationRh> {
  if (!peutRegulariserRh(c)) return refuse;
  const personnes = mapPersonnes(await c.depot.personnes());
  const moi = personnes.get(c.moi.id);
  const idCible = typeof saisie.idCollaborateur === "number" ? saisie.idCollaborateur : Number(saisie.idCollaborateur);
  const cible = Number.isInteger(idCible) ? personnes.get(idCible) : undefined;
  if (!moi || !estActifLe(moi, c.dateRef) || !cible || cible.id === c.moi.id) return refuse; // jamais pour soi-même
  const r = controlerRegularisationRh(saisie);
  if (!r.ok) return echec("regul_rh_saisie", r.message);
  const { id } = await c.depot.enregistrerRegularisationRh({ idCollaborateur: cible.id, code: r.code, dateEffet: r.dateEffet as DateIso, valeur: r.valeur, unite: r.unite, motif: r.motif, auteur: c.moi.id, auteurLibelle: libelleAuteur(c) });
  return { statut: "ok", id, prenom: (await c.depot.identites([cible.id]))[0]?.prenom ?? "" };
}
