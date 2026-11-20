/**
 * Services serveur du tableau de bord RH (RG-TBRH-01 à 16 ; avis RGPD CT-TBRH-01 à 30, NC-TBRH-01 à 05 ; D-103, D-104).
 *
 * Ces fonctions ne connaissent ni Next.js ni Supabase : l'accès aux données est injecté (DepotTbrh + DepotAbsences), ce qui les rend
 * testables avec le fichier fictif (tests/tableau-de-bord-rh-services.test.ts).
 *
 * ORDRE DES CONTRÔLES, pour CHAQUE carte (un appel par carte, pas seulement pour la page), avant toute lecture de donnée métier :
 *   1. le rôle (relu en base) est RH_ADMIN et la VUE ACTIVE (relue côté serveur) est « rh » ; sinon refus tracé (code « droit ») ;
 *   2. limite de débit : 30 lectures par minute et par session ; au-delà, « limite » sans donnée (une trace par minute) ;
 *   3. le navigateur n'envoie QUE le nom de la carte : toute autre entrée (période, mois, date, identifiant, type, vue…), toute carte
 *      inexistante ou exclue (par service, croisé, export, solde, salaire, potentiel, 9-box, type…) est refusée (codes neutres tracés) ;
 *   4. seulement ensuite, lecture. Chaque réponse est construite champ par champ (liste blanche) : jamais de nom, d'identifiant,
 *      de type d'absence, de numérateur, de dénominateur ni de taille de population.
 * TOUS les refus renvoient EXACTEMENT la même réponse (« refuse »), quelle que soit la raison (NC-TBRH-03, CT-TBRH-06).
 * Le journal ne reçoit jamais de valeur : seulement la personne, la carte visée et un code neutre.
 */
import type { DateIso } from "@/lib/absences/calendrier";
import { estJourOuvre } from "@/lib/absences/calendrier";
import { joursDansFenetre, nomDuMois } from "@/lib/tableau-de-bord/calculs";
import type { ContexteAbs, DepotAbsences } from "@/lib/absences/services";
import {
  compter, decouper, delaiMoyen, effectifs, estActif, estDansPopulationAbsences, joursOuvresEcoules, premierDuMois, SEUIL, suiviEntretiens, suiviOnboarding,
  tauxAbsence, trierContrats, trierServices, type Decoupage, type EntretienTbrh, type FicheOnboardingTbrh, type PersonneTbrh,
} from "./calculs";

/** Limite de lectures par minute et par session (QTBRH-05, D-104). */
export const LECTURES_PAR_MINUTE = 30;

export const CARTES = ["effectifs", "repartition", "absences", "recrutement", "entretiens", "onboarding"] as const;
export type CarteTbrh = (typeof CARTES)[number];
export const estCarte = (v: unknown): v is CarteTbrh => typeof v === "string" && (CARTES as readonly string[]).includes(v);

/**
 * Données demandées par un appel direct et qui n'existent pas dans ce tableau (RG-TBRH-13) : refus tracé « exclue ».
 * Toute autre valeur inconnue : refus tracé « inconnue ». Même réponse dans les deux cas.
 */
const EXCLUES = [
  "taux-par-service", "absents-par-service", "repartition-croisee", "soldes", "salaires", "potentiel", "9-box", "type", "export", "n-1",
];

export type CodeRefus = "droit" | "exclue" | "inconnue" | "parametre" | "debit";

// ---------------------------------------------------------------------------
// Données injectées
// ---------------------------------------------------------------------------

export interface OffreTbrh { id: string; statut: string; datePublication: DateIso | null }
/** `integreLe` : jour de Paris du passage en « Intégré » (candidatures.integre_le), null sinon. */
export interface CarteCandidatTbrh { offreId: string; colonne: string; integreLe: DateIso | null }

export interface DepotTbrh {
  /** Fiches collaborateurs : dates, contrat et service seulement (jamais de nom, de salaire ni de solde). */
  personnes(): Promise<PersonneTbrh[]>;
  offres(): Promise<OffreTbrh[]>;
  cartes(): Promise<CarteCandidatTbrh[]>;
  entretiens(): Promise<EntretienTbrh[]>;
  onboardings(): Promise<FicheOnboardingTbrh[]>;
  /** Compteur de débit atomique : vrai tant que la limite n'est pas atteinte. */
  debit(cle: string, max: number): Promise<boolean>;
  /** Trace d'un refus (auteur, carte visée, code neutre) : jamais de valeur. Ne lève jamais d'erreur. */
  tracer(auteur: number, carte: CarteTbrh | "aucune", code: CodeRefus): Promise<void>;
}

export interface ContexteTbrh {
  moi: { id: number; profil: ContexteAbs["moi"]["profil"] };
  vue: ContexteAbs["vue"];
  /** AAAA-MM-JJ, date du jour à Paris : jamais envoyée par le navigateur. */
  dateRef: DateIso;
  /** Identifiant de la session de connexion (limite de débit « par session »), sinon la personne. */
  session: string;
  absences: Pick<DepotAbsences, "valideesDans">;
  depot: DepotTbrh;
  /** Modules disponibles (RG-TBRH-02, 12 point 4) : une carte d'un module retiré n'existe pas. */
  modules: { recrutement: boolean; entretiens: boolean };
}

// ---------------------------------------------------------------------------
// Formes des réponses (liste blanche)
// ---------------------------------------------------------------------------

/** Refus : UNE seule forme pour tous les cas (rôle, vue, carte inexistante, donnée exclue, paramètre). */
export type Refus = { statut: "refuse" };
export type Limite = { statut: "limite" };
export type BaseVide = { statut: "base_vide" };
const refuse: Refus = { statut: "refuse" };

export interface DonneesEffectifs { statut: "ok"; actifs: number; entrees: number; sorties: number; mois: string }
export interface DonneesRepartition { statut: "ok"; services: Decoupage; contrats: Decoupage; nbServices: number }
export interface DonneesAbsences {
  statut: "ok";
  mois: string;
  /** Taux en pourcentage au dixième ; « non_applicable » si moins de 5 personnes ou aucun jour ouvré écoulé. */
  taux: { statut: "ok"; pourcent: number } | { statut: "non_applicable" };
  absents: { statut: "ok"; nombre: number } | { statut: "jour_non_ouvre" } | { statut: "non_applicable" };
}
export interface DonneesRecrutement {
  statut: "ok";
  offresOuvertes: number;
  etapes: { libelle: string; nombre: number }[];
  candidatsEnCours: number;
  delai: { statut: "ok"; jours: number; offres: number } | { statut: "aucun" };
}
export type DonneesEntretiens = { statut: "ok"; pourcentSignes: number; campagnes: number; enRetard: number } | { statut: "aucune" };
export type DonneesOnboarding = { statut: "ok"; enCours: number; avancementMoyen: number } | { statut: "aucun" };

export type DonneesCarte = DonneesEffectifs | DonneesRepartition | DonneesAbsences | DonneesRecrutement | DonneesEntretiens | DonneesOnboarding;
export type ReponseCarte<T> = T | BaseVide | Refus | Limite;

// ---------------------------------------------------------------------------
// Contrôles communs (1 à 3)
// ---------------------------------------------------------------------------

async function refuser(c: ContexteTbrh, carte: CarteTbrh | "aucune", code: CodeRefus): Promise<Refus> {
  await c.depot.tracer(c.moi.id, carte, code).catch(() => undefined);
  return refuse;
}

/** Un module retiré : sa carte n'existe pas (aucun chiffre « 0 » à sa place). */
export const carteDisponible = (c: Pick<ContexteTbrh, "modules">, carte: CarteTbrh) =>
  (carte !== "recrutement" || c.modules.recrutement) && (carte !== "entretiens" || c.modules.entretiens) && (carte !== "onboarding" || c.modules.recrutement);

export const cartesAffichees = (c: Pick<ContexteTbrh, "modules">): CarteTbrh[] => CARTES.filter((x) => carteDisponible(c, x));

async function controler(c: ContexteTbrh, carte: unknown, entree: unknown): Promise<CarteTbrh | Refus | Limite> {
  // 1. rôle et vue : un RH_ADMIN en vue manager ou collaborateur n'a aucun droit RH (RG-GTA-98) ; vue absente = collaborateur
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh") return refuser(c, estCarte(carte) ? carte : "aucune", "droit");
  // 2. débit : seul un RH_ADMIN en vue RH arrive ici, la réponse ne révèle rien à un autre profil
  if (!(await c.depot.debit(`tbrh:${c.session}`, LECTURES_PAR_MINUTE))) {
    // une seule trace par minute et par personne (le journal ne se remplit pas)
    if (await c.depot.debit(`tbrhtrace:${c.session}`, 1)) await c.depot.tracer(c.moi.id, estCarte(carte) ? carte : "aucune", "debit").catch(() => undefined);
    return { statut: "limite" };
  }
  // 3. carte demandée : le nom, rien d'autre
  if (entree !== undefined && entree !== null) return refuser(c, estCarte(carte) ? carte : "aucune", "parametre");
  if (!estCarte(carte)) return refuser(c, "aucune", typeof carte === "string" && EXCLUES.includes(carte) ? "exclue" : "inconnue");
  if (!carteDisponible(c, carte)) return refuser(c, carte, "inconnue");
  return carte;
}

const mois = (c: ContexteTbrh) => `${nomDuMois(c.dateRef)} ${c.dateRef.slice(0, 4)}`;

// ---------------------------------------------------------------------------
// Cartes
// ---------------------------------------------------------------------------

async function effectifsCarte(c: ContexteTbrh): Promise<ReponseCarte<DonneesEffectifs>> {
  const p = await c.depot.personnes();
  if (p.length === 0) return { statut: "base_vide" };
  return { statut: "ok", ...effectifs(p, c.dateRef), mois: mois(c) };
}

async function repartitionCarte(c: ContexteTbrh): Promise<ReponseCarte<DonneesRepartition>> {
  const p = await c.depot.personnes();
  if (p.length === 0) return { statut: "base_vide" };
  const actifs = p.filter((x) => estActif(x, c.dateRef));
  // chaque découpage est calculé, regroupé PUIS seulement ensuite mis en forme : jamais de croisement service × contrat
  const services = decouper(trierServices(compter(actifs.map((x) => x.codeService))));
  const contrats = decouper(trierContrats(compter(actifs.map((x) => x.typeContrat))));
  // « services représentés » : services affichés seuls (la ligne regroupée ne révèle pas combien de services elle cache)
  const nbServices = services.statut === "ok" ? services.lignes.filter((l) => !l.regroupe).length : 0;
  return { statut: "ok", services, contrats, nbServices };
}

/**
 * Demi-journées d'absence « Validée » (la Maladie « prise en compte » l'est aussi) de chaque personne, entre `debut` et `jour` inclus.
 * UNE SEULE fonction pour la carte « Absences » et pour People Insights (RG-PIN-13 point 2) : le type d'absence n'est jamais lu.
 */
export function demiJoursParPersonne(
  brutes: readonly { idCollaborateur: number; statut: string; debut: DateIso; fin: DateIso; debutApresMidi: boolean; finAMidi: boolean }[],
  ids: ReadonlySet<number>, debut: DateIso, jour: DateIso,
): Map<number, number> {
  const m = new Map<number, number>();
  for (const d of brutes) {
    if (d.statut !== "validee" || !ids.has(d.idCollaborateur)) continue;
    m.set(d.idCollaborateur, (m.get(d.idCollaborateur) ?? 0) + Math.round(2 * joursDansFenetre(d, debut, jour)));
  }
  return m;
}

async function absencesCarte(c: ContexteTbrh): Promise<ReponseCarte<DonneesAbsences>> {
  const toutes = await c.depot.personnes();
  if (toutes.length === 0) return { statut: "base_vide" };
  const jour = c.dateRef;
  const population = toutes.filter((x) => estDansPopulationAbsences(x, jour));
  const effectifPop = population.length;
  const debut = premierDuMois(jour);
  const joursOuvres = joursOuvresEcoules(jour);
  // sous le seuil : AUCUN chiffre n'est calculé ni lu (les deux lignes sont « Non applicable », NC-TBRH-01)
  if (effectifPop < SEUIL) return { statut: "ok", mois: mois(c), taux: { statut: "non_applicable" }, absents: { statut: "non_applicable" } };
  const ids = new Set(population.map((x) => x.id));
  const brutes = await c.absences.valideesDans([...ids], debut, jour);
  // statut « Validée » seulement (la Maladie « prise en compte » l'est aussi) ; tous types confondus : le type n'est jamais lu
  const absences = brutes.filter((d) => d.statut === "validee" && ids.has(d.idCollaborateur));
  const demiJours = [...demiJoursParPersonne(brutes, ids, debut, jour).values()].reduce((s, n) => s + n, 0);
  const taux = tauxAbsence(demiJours, joursOuvres, effectifPop);
  const presents = new Set(absences.filter((d) => joursDansFenetre(d, jour, jour) > 0).map((d) => d.idCollaborateur));
  return {
    statut: "ok",
    mois: mois(c),
    taux: taux === null ? { statut: "non_applicable" } : { statut: "ok", pourcent: taux },
    absents: estJourOuvre(jour) ? { statut: "ok", nombre: presents.size } : { statut: "jour_non_ouvre" },
  };
}

const ETAPES = ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée"] as const;

async function recrutementCarte(c: ContexteTbrh): Promise<ReponseCarte<DonneesRecrutement>> {
  const [offres, cartes] = await Promise.all([c.depot.offres(), c.depot.cartes()]);
  const ouvertes = new Set(offres.filter((o) => o.statut === "publiee").map((o) => o.id));
  const enCours = cartes.filter((x) => ouvertes.has(x.offreId));
  const etapes = ouvertes.size === 0 ? [] : ETAPES.map((libelle) => ({ libelle, nombre: enCours.filter((x) => x.colonne === libelle).length }));
  const integre = new Map<string, DateIso>();
  for (const x of cartes) if (x.colonne === "Intégré" && x.integreLe) integre.set(x.offreId, x.integreLe);
  const pourvues = offres
    .filter((o) => o.statut === "pourvue" && o.datePublication && integre.has(o.id))
    .map((o) => ({ datePublication: o.datePublication as DateIso, dateIntegre: integre.get(o.id) as DateIso }));
  const delai = delaiMoyen(pourvues);
  return {
    statut: "ok",
    offresOuvertes: ouvertes.size,
    etapes,
    candidatsEnCours: etapes.reduce((s, e) => s + e.nombre, 0),
    delai: delai ? { statut: "ok", ...delai } : { statut: "aucun" },
  };
}

async function entretiensCarte(c: ContexteTbrh): Promise<ReponseCarte<DonneesEntretiens>> {
  const r = suiviEntretiens(await c.depot.entretiens(), c.dateRef);
  return r ? { statut: "ok", pourcentSignes: r.pourcentSignes, campagnes: r.campagnes, enRetard: r.enRetard } : { statut: "aucune" };
}

async function onboardingCarte(c: ContexteTbrh): Promise<ReponseCarte<DonneesOnboarding>> {
  const r = suiviOnboarding(await c.depot.onboardings());
  return r ? { statut: "ok", ...r } : { statut: "aucun" };
}

/** Une carte, un appel : contrôles puis calcul. Une erreur de lecture est LEVÉE (l'action la traduit en « carte indisponible »). */
export async function lireCarte(c: ContexteTbrh, carte: unknown, entree?: unknown): Promise<ReponseCarte<DonneesCarte>> {
  const r = await controler(c, carte, entree);
  if (typeof r !== "string") return r;
  switch (r) {
    case "effectifs": return effectifsCarte(c);
    case "repartition": return repartitionCarte(c);
    case "absences": return absencesCarte(c);
    case "recrutement": return recrutementCarte(c);
    case "entretiens": return entretiensCarte(c);
    case "onboarding": return onboardingCarte(c);
  }
}
