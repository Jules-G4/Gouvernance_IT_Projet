/**
 * Services serveur du tableau de bord manager (CDC §5.4 ; RG-GTA-114 à 129, droits CT-TB-01 à 40).
 *
 * Ces fonctions ne connaissent ni Next.js ni Supabase : l'accès aux données est celui des absences (DepotAbsences),
 * ce qui les rend testables avec le fichier fictif (tests/tableau-de-bord-services.test.ts).
 *
 * ORDRE DES CONTRÔLES (rgpd §4), pour CHAQUE bloc, avant toute lecture de donnée métier :
 *   1. le navigateur n'envoie QUE le périmètre, la semaine et (pagination) un nombre de lignes : toute autre clé, tout
 *      identifiant, toute autre valeur est refusé de la même façon (RG-GTA-115 point 6) ;
 *   2. la personne est active et sa VUE ACTIVE (relue côté serveur) est « manager » ; un RH_ADMIN doit avoir au moins un
 *      subordonné actif (RG-GTA-114) ;
 *   3. l'équipe est RECALCULÉE (ligne hiérarchique, actifs, sans le manager lui-même) puis filtrée par le périmètre ;
 *   4. seulement ensuite, lecture. Chaque réponse est construite champ par champ (liste blanche) : AUCUN champ « type »,
 *      statut, valideur, date de saisie ni identifiant de demande dans « absents » et « jours d'absence » (RG-GTA-123).
 * Le refus est NEUTRE et identique pour une personne hors ligne et une personne inexistante (aucun identifiant n'est lu).
 */
import { ajouterJours, type DateIso } from "@/lib/absences/calendrier";
import { libelleVuePartagee } from "@/lib/absences/messages";
import {
  demandesAValider, ligne, type CarteDemande, type ContexteAbs, type DemandeLigne, type Refus,
} from "@/lib/absences/services";
import { calculerValideur, estActifLe, type PersonneAbs } from "@/lib/absences/valideur";
import type { ColonneExport, LigneExport, Preparation } from "@/lib/export/moteur";
import {
  PERIMETRE_PAR_DEFAUT, bornesSemaines, choisirSemaine, dateComplete, dernierDuMois, dimancheDe, estPerimetreTdb, estSalarieAvecSoldes,
  intituleSemaine, joursDansFenetre, lundiDe, momentExport, moyenneDixiemes, nomDuMois, premierDuMois, texteDates, type PerimetreTdb,
} from "./calculs";

const refuse: Refus = { statut: "refuse" };

/** Nombre de lignes de « Jours d'absence » demandées au serveur à la fois (D-027, « Afficher 25 de plus »). */
export const PAGE_JOURS = 25;
const MAX_LIGNES_JOURS = 5000;

// ---------------------------------------------------------------------------
// Formes des réponses (liste blanche)
// ---------------------------------------------------------------------------

export interface BlocEffectif { personnes: number; salaries: number }

export interface AlerteSoldeNegatif { prenom: string; nom: string; type: "CP" | "RTT"; valeur: number }
export interface BlocAlertes {
  /** Nombre de la liste « Demandes à valider » (jamais plus) et date d'ENVOI de la plus ancienne (AAAA-MM-JJ). */
  enAttente: { nombre: number; plusAncienneLe: DateIso | null } | null;
  soldesNegatifs: AlerteSoldeNegatif[];
}

/** Une ligne « Prénom NOM — type — dates » (D-151). Rien d'autre : ni statut, ni valideur, ni date de saisie, ni pièce jointe. */
export interface LigneAbsent {
  /** D-146 : identifiant de la personne (stories du manager → sa fiche, contrôlée côté serveur, D-006). Absent ailleurs. */
  id?: number;
  nom: string;
  prenom: string;
  libelle: string;
  debut: DateIso;
  fin: DateIso;
  debutApresMidi: boolean;
  finAMidi: boolean;
  dates: string;
}
export interface BlocAbsents {
  lundi: DateIso;
  dimanche: DateIso;
  intitule: string;
  semaineCourante: boolean;
  /** Lundi de la semaine précédente / suivante, ou null si la borne est atteinte (RG-GTA-120 point 5). */
  precedente: DateIso | null;
  suivante: DateIso | null;
  limitePassee: DateIso;
  lignes: LigneAbsent[];
}

export interface LigneJours { nom: string; prenom: string; jours: number }
export interface BlocJours {
  /** « décembre » : le mois civil en cours (période par défaut). */
  mois: string;
  annee: string;
  /** D-144, RG-GTA-155 : période affichée (AAAA-MM-JJ), le mois en cours par défaut. */
  du: DateIso;
  au: DateIso;
  /** Nombre de personnes de l'équipe (toutes pages). */
  total: number;
  lignes: LigneJours[];
}

export interface BlocSolde { cp: number | null; rtt: number | null; salaries: number }

export interface TableauDeBord {
  statut: "ok";
  vide: false;
  perimetre: PerimetreTdb;
  /** Le filtre n'existe que si « Mes équipes » et « Toute ma ligne » diffèrent (RG-GTA-115 point 5). */
  selecteurPerimetre: boolean;
  effectif: BlocEffectif;
  /** null : le bloc n'a pas pu être calculé (erreur dans ce bloc seulement, M-TDB-33). */
  alertes: BlocAlertes | null;
  demandes: CarteDemande[] | null;
  absents: BlocAbsents | null;
  jours: BlocJours | null;
  solde: BlocSolde | null;
  /** D-144, RG-GTA-154 : absences validées des 2 prochaines semaines (aujourd'hui compris), pour les stories de l'accueil. */
  prochaines: LigneAbsent[] | null;
}
export interface TableauDeBordVide { statut: "ok"; vide: true }

export interface EntreeTdb { perimetre?: unknown; semaine?: unknown; nombre?: unknown; du?: unknown; au?: unknown }

// ---------------------------------------------------------------------------
// Contrôles communs
// ---------------------------------------------------------------------------

interface Base {
  c: ContexteAbs;
  personnes: Map<number, PersonneAbs>;
  perimetre: PerimetreTdb;
  /** Équipe du périmètre choisi : actifs, sans le manager. */
  ids: number[];
  idsEquipes: number[];
  idsLigne: number[];
  lundi: DateIso;
  nombre: number;
  /** Période des jours d'absence (RG-GTA-155). */
  du: DateIso;
  au: DateIso;
}

const CLES_AUTORISEES = ["perimetre", "semaine", "nombre", "du", "au"];

type Lecture = { ok: true; perimetre: PerimetreTdb; semaine: unknown; nombre: number; du: unknown; au: unknown } | { ok: false };

/** D-144, D-153 : stories = toutes les absences validées à venir, sur un an glissant (aujourd'hui compris). */
export const JOURS_STORIES = 366;
const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/;
const dateValide = (v: unknown): v is DateIso => typeof v === "string" && DATE_ISO.test(v) && new Date(`${v}T12:00:00Z`).toISOString().slice(0, 10) === v;

/**
 * RG-GTA-155 : période des jours d'absence. Absente : le mois en cours. Sinon deux dates valides, du ≤ au, 366 jours au plus,
 * au plus 12 mois dans le passé (QTR-01) et 12 mois dans le futur. Toute autre valeur : null (refus tracé, comme les autres paramètres).
 */
export function periodeJours(du: unknown, au: unknown, jour: DateIso): { du: DateIso; au: DateIso } | null {
  if (du === undefined && au === undefined) return { du: premierDuMois(jour), au: dernierDuMois(jour) };
  if (!dateValide(du) || !dateValide(au) || du > au) return null;
  if (au > ajouterJours(du, 365) || du < ajouterJours(jour, -366) || au > ajouterJours(jour, 366)) return null;
  return { du, au };
}

/** Le navigateur n'envoie que ses choix : tout le reste (identifiant, service, manager, mois, date du jour…) est refusé. */
function lireEntree(entree: unknown): Lecture {
  if (entree === undefined || entree === null) return { ok: true, perimetre: PERIMETRE_PAR_DEFAUT, semaine: undefined, nombre: PAGE_JOURS, du: undefined, au: undefined };
  if (typeof entree !== "object" || Array.isArray(entree)) return { ok: false };
  const e = entree as Record<string, unknown>;
  if (Object.keys(e).some((k) => !CLES_AUTORISEES.includes(k))) return { ok: false };
  let perimetre = PERIMETRE_PAR_DEFAUT;
  if (e.perimetre !== undefined) {
    if (!estPerimetreTdb(e.perimetre)) return { ok: false };
    perimetre = e.perimetre;
  }
  let nombre = PAGE_JOURS;
  if (e.nombre !== undefined) {
    if (typeof e.nombre !== "number" || !Number.isInteger(e.nombre) || e.nombre < PAGE_JOURS || e.nombre > MAX_LIGNES_JOURS || e.nombre % PAGE_JOURS !== 0) return { ok: false };
    nombre = e.nombre;
  }
  return { ok: true, perimetre, semaine: e.semaine, nombre, du: e.du, au: e.au };
}

const libelleAuteur = (c: ContexteAbs) => `${c.moi.prenom} ${c.moi.nom} (${c.moi.id})`;
const tracerRefus = (c: ContexteAbs, raison: string) => c.depot.tracer(c.moi.id, libelleAuteur(c), null, raison).catch(() => undefined);

/** Équipe de valideur : les personnes de la ligne dont CE manager est le valideur ordinaire (RG-GTA-72, RG-GTA-115). */
function equipesDeValideur(idManager: number, ligneIds: Set<number>, personnes: Map<number, PersonneAbs>, jour: DateIso): number[] {
  const res: number[] = [];
  for (const id of ligneIds) {
    const p = personnes.get(id);
    if (!p) continue;
    const v = calculerValideur(p, "CP", personnes, jour);
    if (v.via === "manager" && v.ids[0] === idManager) res.push(id);
  }
  return res;
}

/**
 * Contrôles 1 à 3. Renvoie la base de calcul, « vide » (manager sans personne active : TB-11) ou le refus neutre.
 * Aucune donnée métier (absence, solde, nom) n'est lue avant que les contrôles soient passés.
 */
export async function preparerTableau(c: ContexteAbs, entree: unknown): Promise<Base | { vide: true } | Refus> {
  const lecture = lireEntree(entree);
  if (!lecture.ok) {
    await tracerRefus(c, "tableau de bord refusé : paramètre non autorisé");
    return refuse;
  }
  // Vue active relue côté serveur : toute vue autre que « manager » est traitée comme la vue collaborateur (RG-GTA-98)
  if (c.moi.profil === "COLLABORATEUR" || c.vue !== "manager") {
    await tracerRefus(c, "tableau de bord refusé : vue ou rôle");
    return refuse;
  }
  const personnes = new Map((await c.depot.personnes()).map((p) => [p.id, p]));
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;

  const ligneIds = ligne(c.moi.id, personnes, c.dateRef); // actifs de la ligne, sans le manager (RG-GTA-116)
  if (ligneIds.size === 0) {
    if (c.moi.profil === "RH_ADMIN") {
      await tracerRefus(c, "tableau de bord refusé : aucun subordonné actif");
      return refuse; // RG-GTA-114 : pas de vue manager sans subordonné actif
    }
    return { vide: true }; // RG-GTA-124 : un MANAGER garde sa vue
  }
  const semaine = choisirSemaine(lecture.semaine, c.dateRef);
  if (!semaine.ok) {
    await tracerRefus(c, "tableau de bord refusé : semaine non autorisée");
    return refuse;
  }
  const periode = periodeJours(lecture.du, lecture.au, c.dateRef);
  if (!periode) {
    await tracerRefus(c, "tableau de bord refusé : période non autorisée");
    return refuse;
  }
  const idsLigne = [...ligneIds].sort((a, b) => a - b);
  const idsEquipes = equipesDeValideur(c.moi.id, ligneIds, personnes, c.dateRef).sort((a, b) => a - b);
  return {
    c, personnes, perimetre: lecture.perimetre, idsLigne, idsEquipes, ids: lecture.perimetre === "ligne" ? idsLigne : idsEquipes,
    lundi: semaine.lundi, nombre: lecture.nombre, du: periode.du, au: periode.au,
  };
}

const estBase = (x: Base | { vide: true } | Refus): x is Base => "personnes" in x;

// ---------------------------------------------------------------------------
// Sélection d'absences : UNE SEULE fonction pour la liste et le total (RG-GTA-120 point 1, RG-GTA-121 point 7, CT-TB-14)
// ---------------------------------------------------------------------------

interface Selection { absences: DemandeLigne[] }

/** Absences « Validée » des personnes de l'équipe qui touchent [du ; au]. Jamais de soustraction d'un type : aucun type n'est lu. */
async function selectionnerAbsences(b: Base, du: DateIso, au: DateIso): Promise<Selection> {
  const dansEquipe = new Set(b.ids);
  const brutes = await b.c.depot.valideesDans(b.ids, du, au);
  return { absences: brutes.filter((d) => d.statut === "validee" && dansEquipe.has(d.idCollaborateur)) };
}

const comparerNoms = (a: { nom: string; prenom: string }, b: { nom: string; prenom: string }) =>
  a.nom.localeCompare(b.nom, "fr") || a.prenom.localeCompare(b.prenom, "fr");

// ---------------------------------------------------------------------------
// Blocs (fonctions pures sur la base et la sélection)
// ---------------------------------------------------------------------------

function construireAbsents(b: Base, sel: Selection, identites: Map<number, { nom: string; prenom: string }>): BlocAbsents {
  const lundi = b.lundi;
  const dimanche = dimancheDe(lundi);
  const bornes = bornesSemaines(b.c.dateRef);
  const lignes = sel.absences
    .filter((d) => joursDansFenetre(d, lundi, dimanche) > 0) // au moins un jour ouvré dans la semaine (RG-GTA-120 point 1)
    .map((d) => {
      const i = identites.get(d.idCollaborateur);
      return {
        nom: i?.nom ?? "", prenom: i?.prenom ?? "", libelle: libelleVuePartagee(d.type), debut: d.debut, fin: d.fin,
        debutApresMidi: d.debutApresMidi, finAMidi: d.finAMidi, dates: texteDates(d),
      } satisfies LigneAbsent;
    })
    .sort((x, y) => x.debut.localeCompare(y.debut) || comparerNoms(x, y));
  return {
    lundi, dimanche, intitule: intituleSemaine(lundi), semaineCourante: lundi === lundiDe(b.c.dateRef),
    precedente: lundi > bornes.premierLundi ? ajouterJours(lundi, -7) : null,
    suivante: lundi < bornes.dernierLundi ? ajouterJours(lundi, 7) : null,
    limitePassee: bornes.limitePassee, lignes,
  };
}

/** RG-GTA-154 (D-153) : absences en cours ou à venir sur l'année glissante (au moins un jour ouvré), triées par date de début. */
function construireProchaines(b: Base, sel: Selection, identites: Map<number, { nom: string; prenom: string }>): LigneAbsent[] {
  const fin = ajouterJours(b.c.dateRef, JOURS_STORIES - 1);
  return sel.absences
    .filter((d) => d.fin >= b.c.dateRef && joursDansFenetre(d, b.c.dateRef, fin) > 0)
    .map((d) => {
      const i = identites.get(d.idCollaborateur);
      return { id: d.idCollaborateur, nom: i?.nom ?? "", prenom: i?.prenom ?? "", libelle: libelleVuePartagee(d.type), debut: d.debut, fin: d.fin, debutApresMidi: d.debutApresMidi, finAMidi: d.finAMidi, dates: texteDates(d) } satisfies LigneAbsent;
    })
    .sort((x, y) => x.debut.localeCompare(y.debut) || comparerNoms(x, y));
}

function construireJours(b: Base, sel: Selection, identites: Map<number, { nom: string; prenom: string }>, nombre: number): BlocJours {
  const { du, au } = b;
  const total = new Map<number, number>(b.ids.map((id) => [id, 0]));
  for (const d of sel.absences) {
    // pondération de RG-GTA-55, recoupée à la période : seuls les jours COMPRIS dans la période comptent (RG-GTA-121 point 3, RG-GTA-155)
    total.set(d.idCollaborateur, (total.get(d.idCollaborateur) ?? 0) + joursDansFenetre(d, du, au));
  }
  const toutes = b.ids
    .map((id) => ({ nom: identites.get(id)?.nom ?? "", prenom: identites.get(id)?.prenom ?? "", jours: Math.round((total.get(id) ?? 0) * 10) / 10 }))
    .sort(comparerNoms);
  return { mois: nomDuMois(b.c.dateRef), annee: b.c.dateRef.slice(0, 4), du, au, total: toutes.length, lignes: toutes.slice(0, nombre) };
}

/** Salariés de l'équipe titulaires de CP et de RTT : le MÊME ensemble pour l'effectif et la moyenne (RG-GTA-117). */
const salariesDe = (b: Base) => b.ids.filter((id) => estSalarieAvecSoldes(b.personnes.get(id)?.typeContrat ?? ""));

async function identitesDe(b: Base, ids: number[]): Promise<Map<number, { nom: string; prenom: string }>> {
  if (ids.length === 0) return new Map();
  return new Map((await b.c.depot.identites(ids)).map((i) => [i.id, { nom: i.nom, prenom: i.prenom }]));
}

async function construireSolde(b: Base, soldes: Map<number, { cp: number | null; rtt: number | null }>): Promise<BlocSolde> {
  const sal = salariesDe(b);
  const cps = sal.map((id) => soldes.get(id)?.cp).filter((x): x is number => typeof x === "number");
  const rtts = sal.map((id) => soldes.get(id)?.rtt).filter((x): x is number => typeof x === "number");
  return { cp: moyenneDixiemes(cps), rtt: moyenneDixiemes(rtts), salaries: sal.length };
}

function construireAlertes(cartes: CarteDemande[], soldes: Map<number, { cp: number | null; rtt: number | null }>, b: Base, identites: Map<number, { nom: string; prenom: string }>): BlocAlertes {
  const dates = cartes.map((x) => x.envoyeeLe).filter((x): x is string => x !== null).sort();
  const negatifs: AlerteSoldeNegatif[] = [];
  for (const id of salariesDe(b)) {
    const s = soldes.get(id);
    const i = identites.get(id);
    if (!s || !i) continue;
    if (s.cp !== null && s.cp < 0) negatifs.push({ prenom: i.prenom, nom: i.nom, type: "CP", valeur: s.cp });
    if (s.rtt !== null && s.rtt < 0) negatifs.push({ prenom: i.prenom, nom: i.nom, type: "RTT", valeur: s.rtt });
  }
  negatifs.sort((x, y) => comparerNoms(x, y) || x.type.localeCompare(y.type));
  return {
    enAttente: cartes.length > 0 ? { nombre: cartes.length, plusAncienneLe: dates.length ? dateParis(dates[0]) : null } : null,
    soldesNegatifs: negatifs,
  };
}

/** AAAA-MM-JJ à Paris d'un horodatage (date d'ENVOI de la demande). */
function dateParis(iso: string): DateIso {
  const p = Object.fromEntries(new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

// ---------------------------------------------------------------------------
// Services : un par bloc (appel direct), et l'ensemble (page)
// ---------------------------------------------------------------------------

export type ReponseBloc<T> = { statut: "ok"; donnees: T } | { statut: "vide" } | Refus;

async function bloc<T>(c: ContexteAbs, entree: unknown, f: (b: Base) => Promise<T>): Promise<ReponseBloc<T>> {
  const b = await preparerTableau(c, entree);
  if (!estBase(b)) return "vide" in b ? { statut: "vide" } : refuse;
  return { statut: "ok", donnees: await f(b) };
}

export const blocEffectif = (c: ContexteAbs, entree?: unknown) =>
  bloc<BlocEffectif>(c, entree, async (b) => ({ personnes: b.ids.length, salaries: salariesDe(b).length }));

export const blocSolde = (c: ContexteAbs, entree?: unknown) =>
  bloc<BlocSolde>(c, entree, async (b) => construireSolde(b, await c.depot.soldesDe(salariesDe(b))));

export const blocAbsents = (c: ContexteAbs, entree?: unknown) =>
  bloc<BlocAbsents>(c, entree, async (b) => {
    const sel = await selectionnerAbsences(b, b.lundi, dimancheDe(b.lundi));
    return construireAbsents(b, sel, await identitesDe(b, [...new Set(sel.absences.map((d) => d.idCollaborateur))]));
  });

export const blocJours = (c: ContexteAbs, entree?: unknown) =>
  bloc<BlocJours>(c, entree, async (b) => {
    const sel = await selectionnerAbsences(b, b.du, b.au);
    return construireJours(b, sel, await identitesDe(b, b.ids), b.nombre);
  });

export const blocAlertes = (c: ContexteAbs, entree?: unknown) =>
  bloc<BlocAlertes>(c, entree, async (b) => {
    const demandes = await demandesAValider(c);
    const cartes = demandes.statut === "ok" ? demandes.cartes : [];
    const sal = salariesDe(b);
    return construireAlertes(cartes, await c.depot.soldesDe(sal), b, await identitesDe(b, sal));
  });

/** « Demandes à valider » : celles dont la personne est valideur, indépendantes du périmètre (RG-GTA-119 point 4). */
export const blocDemandes = (c: ContexteAbs, entree?: unknown) =>
  bloc<CarteDemande[]>(c, entree, async () => {
    const r = await demandesAValider(c);
    return r.statut === "ok" ? r.cartes : [];
  });

/** Un bloc qui échoue n'empêche pas les autres de s'afficher (TB-12) : il vaut null. */
async function ou<T>(f: () => Promise<T>): Promise<T | null> {
  try {
    return await f();
  } catch {
    return null;
  }
}

/** Tout le tableau de bord, calculé une seule fois : une lecture des personnes, UNE sélection d'absences pour la liste et le total. */
export async function tableauDeBord(c: ContexteAbs, entree?: unknown): Promise<TableauDeBord | TableauDeBordVide | Refus> {
  const b = await preparerTableau(c, entree);
  if (!estBase(b)) return "vide" in b ? { statut: "ok", vide: true } : refuse;
  const sal = salariesDe(b);
  const [demandesBrutes, soldes, sel] = await Promise.all([
    ou(() => demandesAValider(c)),
    ou(() => c.depot.soldesDe(sal)),
    ou(() => {
      // UNE sélection couvre la semaine affichée, la période des jours d'absence et les 2 semaines des stories
      const debuts = [b.du, b.lundi, c.dateRef].sort();
      const fins = [b.au, dimancheDe(b.lundi), ajouterJours(c.dateRef, JOURS_STORIES - 1)].sort();
      return selectionnerAbsences(b, debuts[0], fins[fins.length - 1]);
    }),
  ]);
  const identites = await ou(() => identitesDe(b, b.ids));
  const cartes = demandesBrutes && demandesBrutes.statut === "ok" ? demandesBrutes.cartes : null;
  return {
    statut: "ok", vide: false, perimetre: b.perimetre,
    selecteurPerimetre: b.idsEquipes.length !== b.idsLigne.length,
    effectif: { personnes: b.ids.length, salaries: sal.length },
    alertes: cartes && soldes && identites ? construireAlertes(cartes, soldes, b, identites) : null,
    demandes: cartes,
    absents: sel && identites ? construireAbsents(b, sel, identites) : null,
    jours: sel && identites ? construireJours(b, sel, identites, b.nombre) : null,
    solde: soldes ? await construireSolde(b, soldes) : null,
    prochaines: sel && identites ? construireProchaines(b, sel, identites) : null,
  };
}

// ---------------------------------------------------------------------------
// Export Excel des deux tableaux (RG-GTA-125) : lignes calculées ICI, colonnes fixées par le serveur
// ---------------------------------------------------------------------------

export const COLONNES_ABSENTS: ColonneExport[] = [
  { cle: "nom", titre: "Nom" }, { cle: "prenom", titre: "Prénom" }, { cle: "absence", titre: "Absence" },
  { cle: "debut", titre: "Date de début" }, { cle: "fin", titre: "Date de fin" }, { cle: "moment", titre: "Matin / après-midi" },
];
export const COLONNES_JOURS: ColonneExport[] = [
  { cle: "nom", titre: "Nom" }, { cle: "prenom", titre: "Prénom" }, { cle: "jours", titre: "Nombre de jours", format: "decimal" },
];

const refusDroits = (c: ContexteAbs): Preparation => ({ ok: false, motif: "droits", auteurId: c.moi.id, profil: c.moi.profil, vue: c.vue });

/** Source d'export : mêmes contrôles et mêmes lignes que l'écran (même sélection d'absences). */
export async function preparerExportTableau(c: ContexteAbs, tableau: "absents-semaine" | "jours-absence-mois", entree: unknown): Promise<Preparation> {
  const id = { auteurId: c.moi.id, profil: c.moi.profil };
  if (c.moi.profil === "COLLABORATEUR") return refusDroits(c);
  if (c.vue !== "manager") return refusDroits(c);
  const b = await preparerTableau(c, entree);
  if (!estBase(b)) return refusDroits(c);
  // Le périmètre et la période exportés sont des CODES, jamais un nom (RG-GTA-109)
  if (tableau === "absents-semaine") {
    const sel = await selectionnerAbsences(b, b.lundi, dimancheDe(b.lundi));
    const r = construireAbsents(b, sel, await identitesDe(b, [...new Set(sel.absences.map((d) => d.idCollaborateur))]));
    const lignes: LigneExport[] = r.lignes.map((l) => ({
      valeurs: { nom: l.nom, prenom: l.prenom, absence: l.libelle, debut: { date: l.debut }, fin: { date: l.fin }, moment: momentExport(l) },
      textes: { nom: l.nom, prenom: l.prenom, absence: l.libelle, debut: dateComplete(l.debut), fin: dateComplete(l.fin), moment: momentExport(l) },
      tris: { debut: l.debut, fin: l.fin },
    }));
    return { ok: true, ...id, vue: "manager", colonnes: COLONNES_ABSENTS, lignes, trace: { perimetre: b.perimetre, semaine: b.lundi } };
  }
  const sel = await selectionnerAbsences(b, b.du, b.au);
  const r = construireJours(b, sel, await identitesDe(b, b.ids), MAX_LIGNES_JOURS);
  const lignes: LigneExport[] = r.lignes.map((l) => ({
    valeurs: { nom: l.nom, prenom: l.prenom, jours: l.jours },
    textes: { nom: l.nom, prenom: l.prenom, jours: String(l.jours).replace(".", ",") },
    tris: { jours: l.jours },
  }));
  return { ok: true, ...id, vue: "manager", colonnes: COLONNES_JOURS, lignes, trace: { perimetre: b.perimetre, du: b.du, au: b.au } };
}

// ---------------------------------------------------------------------------
// Planning de l'équipe (D-172, RG-GTA-170 à 173) : absences VALIDÉES de l'équipe du manager sur une fenêtre de dates, avec un focus sur une personne.
// Mêmes droits et même périmètre que le tableau de bord manager (vue manager, profil MANAGER ou RH_ADMIN avec subordonnés) ; aucune donnée d'une
// personne hors de l'équipe ; seuls l'identité et les dates d'absence sont transmises (libellé « Absent(e) », jamais le motif ni le commentaire).
// ---------------------------------------------------------------------------
export const PLANNING_JOURS_MAX = 62;
export interface PlanningEquipe {
  statut: "ok";
  du: DateIso; au: DateIso;
  /** Identifiant mis en avant, seulement s'il fait partie de l'équipe (sinon null : aucun focus, aucune erreur). */
  focus: number | null;
  membres: { id: number; nom: string; prenom: string }[];
  absences: { id: number; debut: DateIso; fin: DateIso; debutApresMidi: boolean; finAMidi: boolean; libelle: string }[];
}

/** RG-GTA-170 : la fenêtre est contrôlée ici (dates valides, du ≤ au, 62 jours au plus) ; une fenêtre invalide est refusée sans lire aucune absence. */
export function fenetrePlanning(du: unknown, au: unknown): { du: DateIso; au: DateIso } | null {
  if (!dateValide(du) || !dateValide(au) || du > au) return null;
  let n = 0;
  for (let d: DateIso = du; d <= au && n <= PLANNING_JOURS_MAX; d = ajouterJours(d, 1)) n++;
  return n <= PLANNING_JOURS_MAX ? { du, au } : null;
}

/** RG-GTA-252 : base du planning RH = toutes les personnes actives au jour de référence (lecture seule, aucune donnée hors période). */
async function baseRhGlobale(c: ContexteAbs, f: { du: DateIso; au: DateIso }): Promise<Base | Refus> {
  const personnes = new Map((await c.depot.personnes()).map((p) => [p.id, p]));
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refuse;
  const ids = [...personnes.values()].filter((p) => estActifLe(p, c.dateRef)).map((p) => p.id).sort((a, b) => a - b);
  return { c, personnes, perimetre: "ligne", ids, idsEquipes: ids, idsLigne: ids, lundi: c.dateRef, nombre: 1, du: f.du, au: f.au };
}

export async function planningEquipe(c: ContexteAbs, entree: { du: unknown; au: unknown; focus?: unknown }): Promise<PlanningEquipe | Refus | { statut: "vide" }> {
  const f = fenetrePlanning(entree.du, entree.au);
  if (!f) {
    await tracerRefus(c, "planning refusé : fenêtre non autorisée");
    return refuse;
  }
  // RG-GTA-252 : le RH (vue RH) voit le planning de TOUTES les équipes (personnes actives) ; le manager garde sa ligne (RG-GTA-170 à 173)
  const rhGlobal = c.moi.profil === "RH_ADMIN" && c.vue === "rh";
  const b = rhGlobal ? await baseRhGlobale(c, f) : await preparerTableau(c, undefined);
  if (!estBase(b)) return "vide" in b ? { statut: "vide" } : refuse;
  // équipes du manager par défaut (comme les stories) ; si la personne mise en avant est dans sa ligne mais hors de ses équipes directes, toute la ligne est montrée
  const demandeFocus = typeof entree.focus === "string" ? Number(entree.focus) : typeof entree.focus === "number" ? entree.focus : NaN;
  const base: Base = { ...b, ids: Number.isInteger(demandeFocus) && !b.idsEquipes.includes(demandeFocus) && b.idsLigne.includes(demandeFocus) ? b.idsLigne : b.idsEquipes };
  const [sel, identites] = await Promise.all([selectionnerAbsences(base, f.du, f.au), identitesDe(base, base.ids)]);
  const membres = base.ids
    .map((id) => ({ id, nom: identites.get(id)?.nom ?? "", prenom: identites.get(id)?.prenom ?? "" }))
    .sort(comparerNoms);
  const demande = demandeFocus;
  return {
    statut: "ok", du: f.du, au: f.au,
    focus: Number.isInteger(demande) && base.ids.includes(demande) ? demande : null,
    membres,
    absences: sel.absences
      .map((d) => ({ id: d.idCollaborateur, debut: d.debut, fin: d.fin, debutApresMidi: d.debutApresMidi, finAMidi: d.finAMidi, libelle: libelleVuePartagee(d.type) }))
      .sort((x, y) => x.debut.localeCompare(y.debut)),
  };
}
