/**
 * Services serveur de People Insights, bloc « Aide à la lecture » du tableau de bord RH (RG-PIN-01 à 15 ; avis RGPD CT-PIN-01 à 24,
 * NC-PIN-01 à 04 ; D-107, D-108). Mêmes principes que le tableau de bord RH (services.ts), dont il réutilise le dépôt, les absences,
 * le compteur de débit et la population.
 *
 * ORDRE DES CONTRÔLES, pour CHAQUE indicateur (un appel par indicateur), avant toute lecture de donnée métier :
 *   1. rôle (relu en base) RH_ADMIN ET vue active « rh » (relue côté serveur) ; vue absente = collaborateur ; sinon refus tracé ;
 *   2. limite de débit : 10 appels par minute pour le bloc, COMPTÉS aussi dans les 30 du tableau de bord (compteur commun, Q-PIN-04) ;
 *   3. le navigateur n'envoie QUE le nom de l'indicateur ; toute autre entrée (date, période, mois, service, type…) est IGNORÉE : la date
 *      de référence est l'horloge du serveur (RG-PIN-01 point 3) ; un indicateur inexistant ou exclu est refusé et tracé ;
 *   4. seulement ensuite, lecture. Réponses construites champ par champ (liste blanche) : jamais de nom, d'identifiant, de type
 *      d'absence, d'effectif ni de jours d'absence sur l'absentéisme, ni de nombre exact sous 5 entrées ou sorties.
 * TOUS les refus renvoient EXACTEMENT la même réponse. La trace ne contient que : personne, indicateur visé, code neutre.
 */
import { joursOuvresEcoules, premierDuMois, type Decoupage } from "@/lib/tableau-de-bord-rh/calculs";
import { demiJoursParPersonne, type ContexteTbrh, type DepotTbrh } from "@/lib/tableau-de-bord-rh/services";
import {
  absenteismePour100, ancienneteMoyenneAns, coherent, estDansPopulationLecture, grouperAbsenteisme, LIBELLE_AUTRES_PIN, masquerMouvement,
  moisRevolus, mouvements12Mois, tauxRotation, tranchesAnciennete, type GroupeAbsenteisme, type Mouvement,
} from "./calculs";

/** D-108, Q-PIN-04 : 10 appels par minute pour le bloc (3 appels par ouverture). Chacun compte aussi dans les 30 du tableau de bord RH. */
export const APPELS_PIN_PAR_MINUTE = 10;

export const INDICATEURS = ["anciennete", "absenteisme", "rotation"] as const;
export type IndicateurPin = (typeof INDICATEURS)[number];
export const estIndicateur = (v: unknown): v is IndicateurPin => typeof v === "string" && (INDICATEURS as readonly string[]).includes(v);

/** Indicateurs réclamés en direct qui n'existent pas (RG-PIN-12) : refus tracé « exclue ». Toute autre valeur : « inconnue ». */
const EXCLUS = ["rotation-par-service", "absenteisme-par-personne", "export", "type", "salaire", "potentiel", "9-box", "liste", "motif", "n-1", "maladie"];

export type CodeRefusPin = "droit" | "exclue" | "inconnue" | "debit";
export type BlocTrace = IndicateurPin | "inconnu";

export interface DepotPin extends Pick<DepotTbrh, "personnes" | "debit"> {
  /** Trace d'un refus : personne, indicateur visé, code neutre. JAMAIS un paramètre ni une valeur. Ne lève jamais d'erreur. */
  tracerPin(auteur: number, bloc: BlocTrace, code: CodeRefusPin): Promise<void>;
}

export interface ContextePin extends Pick<ContexteTbrh, "moi" | "vue" | "dateRef" | "session" | "absences"> {
  depot: DepotPin;
}

// ---------------------------------------------------------------------------
// Formes des réponses (liste blanche)
// ---------------------------------------------------------------------------

export type RefusPin = { statut: "refuse" };
export type LimitePin = { statut: "limite" };
export type BaseVidePin = { statut: "base_vide" };
const refuse: RefusPin = { statut: "refuse" };

export interface DonneesAnciennete {
  statut: "ok";
  /** « N personnes prises en compte (freelances non comptés) » : somme des tranches, déjà lisible dans les barres. */
  population: number;
  /** null quand l'effectif est inférieur à 5. */
  moyenneAns: number | null;
  tranches: Decoupage;
}
export interface LigneAbsenteisme { libelle: string; valeur: number; regroupe: boolean }
/** Valeur seulement : ni effectif, ni jours d'absence, ni jours théoriques, ni code d'un service regroupé (NC-PIN-03). */
export type DonneesAbsenteisme = { statut: "ok"; lignes: LigneAbsenteisme[] } | { statut: "non_applicable" };
export interface DonneesRotation {
  statut: "ok";
  du: string;
  au: string;
  entrees: Mouvement;
  sorties: Mouvement;
  /** Effectif moyen et taux : présents seulement quand ni les entrées ni les sorties ne désignent personne (0 ou 5 et plus). */
  detail: { statut: "ok"; effectifMoyen: number; taux: number } | { statut: "non_applicable" } | { statut: "masque" };
}
export type DonneesPin = DonneesAnciennete | DonneesAbsenteisme | DonneesRotation;
export type ReponsePin<T = DonneesPin> = T | BaseVidePin | RefusPin | LimitePin;

// ---------------------------------------------------------------------------
// Contrôles
// ---------------------------------------------------------------------------

async function refuser(c: ContextePin, bloc: BlocTrace, code: CodeRefusPin): Promise<RefusPin> {
  await c.depot.tracerPin(c.moi.id, bloc, code).catch(() => undefined);
  return refuse;
}

async function controler(c: ContextePin, bloc: unknown): Promise<IndicateurPin | RefusPin | LimitePin> {
  const vise: BlocTrace = estIndicateur(bloc) ? bloc : "inconnu";
  // 1. rôle et vue : RH_ADMIN en vue RH seulement (RG-PIN-02) ; un manager n'y a jamais droit
  if (c.moi.profil !== "RH_ADMIN" || c.vue !== "rh") return refuser(c, vise, "droit");
  // 2. débit : compteur commun (les appels du bloc comptent aussi dans les 30 du tableau de bord) ET plafond propre de 10
  const dansTbrh = await c.depot.debit(`tbrh:${c.session}`, 30);
  const dansPin = await c.depot.debit(`pin:${c.session}`, APPELS_PIN_PAR_MINUTE);
  if (!dansTbrh || !dansPin) {
    // une seule trace par minute et par personne
    if (await c.depot.debit(`pintrace:${c.session}`, 1)) await c.depot.tracerPin(c.moi.id, vise, "debit").catch(() => undefined);
    return { statut: "limite" };
  }
  // 3. l'indicateur demandé : le nom, rien d'autre (toute autre entrée est ignorée par la signature de lireIndicateur)
  if (!estIndicateur(bloc)) return refuser(c, "inconnu", typeof bloc === "string" && EXCLUS.includes(bloc) ? "exclue" : "inconnue");
  return bloc;
}

// ---------------------------------------------------------------------------
// Indicateurs
// ---------------------------------------------------------------------------

async function populationLecture(c: Pick<ContextePin, "dateRef" | "depot">) {
  const toutes = await c.depot.personnes();
  if (toutes.length === 0) return null;
  return { toutes, actifs: toutes.filter((p) => estDansPopulationLecture(p, c.dateRef)) };
}

async function ancienneteBloc(c: ContextePin): Promise<ReponsePin<DonneesAnciennete>> {
  const lu = await populationLecture(c);
  if (lu === null) return { statut: "base_vide" };
  const pop = lu.actifs;
  const mois = pop.map((p) => moisRevolus(p.dateEmbauche, c.dateRef));
  // effectif inférieur à 5 : « Effectif trop réduit pour être détaillé », aucune moyenne (RG-PIN-04 point 4)
  const assez = pop.length >= 5;
  return {
    statut: "ok",
    population: pop.length,
    moyenneAns: assez ? ancienneteMoyenneAns(mois.reduce((s, m) => s + m, 0), pop.length) : null,
    tranches: tranchesAnciennete(mois),
  };
}

/** Calcul INTERNE de l'absentéisme, avec jours et effectifs : sert aux tests (RG-PIN-13) ; la réponse publique n'en garde que la valeur. */
export async function calculAbsenteismeInterne(c: Pick<ContextePin, "dateRef" | "absences" | "depot">) {
  const lu = await populationLecture(c);
  if (lu === null) return null;
  const pop = lu.actifs;
  const jour = c.dateRef;
  const joursOuvres = joursOuvresEcoules(jour);
  const effectifs = new Map<string, number>();
  for (const p of pop) effectifs.set(p.codeService, (effectifs.get(p.codeService) ?? 0) + 1);
  const groupes = grouperAbsenteisme(effectifs);
  if (groupes === null || joursOuvres <= 0) return { groupes: [] as (GroupeAbsenteisme & { demiJours: number; valeur: number | null })[], demiJoursTotal: 0, joursOuvres, effectifTotal: pop.length };
  const ids = new Set(pop.map((p) => p.id));
  const brutes = await c.absences.valideesDans([...ids], premierDuMois(jour), jour);
  const parPersonne = demiJoursParPersonne(brutes, ids, premierDuMois(jour), jour);
  const serviceDe = new Map(pop.map((p) => [p.id, p.codeService]));
  const detail = groupes.map((g) => {
    let demiJours = 0;
    for (const [id, n] of parPersonne) if (g.services.includes(serviceDe.get(id) as string)) demiJours += n;
    return { ...g, demiJours, valeur: absenteismePour100(demiJours, joursOuvres, g.effectif) };
  });
  return { groupes: detail, demiJoursTotal: detail.reduce((s, g) => s + g.demiJours, 0), joursOuvres, effectifTotal: pop.length };
}

async function absenteismeBloc(c: ContextePin): Promise<ReponsePin<DonneesAbsenteisme>> {
  const r = await calculAbsenteismeInterne(c);
  if (r === null) return { statut: "base_vide" };
  if (r.groupes.length === 0) return { statut: "non_applicable" };
  // liste blanche : le code (ou « Autres ») et la valeur arrondie, rien d'autre
  return {
    statut: "ok",
    lignes: r.groupes.map((g) => ({ libelle: g.code ?? LIBELLE_AUTRES_PIN, valeur: g.valeur ?? 0, regroupe: g.code === null })),
  };
}

/** Calcul INTERNE de la rotation (E0, E1, entrées, sorties) : tests de cohérence seulement, jamais envoyé. */
export async function calculRotationInterne(c: Pick<ContextePin, "dateRef" | "depot">) {
  const lu = await populationLecture(c);
  if (lu === null) return null;
  // E0 compte aussi les personnes déjà sorties à J : la population de la rotation est « non freelance », sans condition d'activité à J
  return mouvements12Mois(lu.toutes.filter((p) => p.typeContrat !== "Freelance"), c.dateRef);
}

async function rotationBloc(c: ContextePin): Promise<ReponsePin<DonneesRotation>> {
  const m = await calculRotationInterne(c);
  if (m === null) return { statut: "base_vide" };
  const mouvementsLisibles = [m.entrees, m.sorties].every((n) => n === 0 || n >= 5);
  let detail: DonneesRotation["detail"] = { statut: "masque" };
  if (mouvementsLisibles) {
    // effectif moyen et taux ne sont calculés pour l'affichage QUE si rien ne désigne une personne (NC-PIN-01) : le moyen révélerait les entrées
    const taux = tauxRotation(m.sorties, m.e0, m.e1);
    detail = taux === null ? { statut: "non_applicable" } : { statut: "ok", effectifMoyen: (m.e0 + m.e1) / 2, taux };
  }
  return { statut: "ok", du: m.debutFenetre, au: c.dateRef, entrees: masquerMouvement(m.entrees), sorties: masquerMouvement(m.sorties), detail };
}

/** Contrôle de cohérence, côté serveur et pour les tests seulement (RG-PIN-09 point 2). */
export async function controleCoherenceRotation(c: Pick<ContextePin, "dateRef" | "depot">): Promise<boolean> {
  const m = await calculRotationInterne(c);
  return m === null ? true : coherent(m);
}

/** Un indicateur, un appel : contrôles puis calcul. Toute entrée supplémentaire (date, période, service…) est ignorée. Une erreur de lecture est LEVÉE. */
export async function lireIndicateur(c: ContextePin, bloc: unknown, ..._ignorees: unknown[]): Promise<ReponsePin> {
  const r = await controler(c, bloc);
  if (typeof r !== "string") return r;
  switch (r) {
    case "anciennete": return ancienneteBloc(c);
    case "absenteisme": return absenteismeBloc(c);
    case "rotation": return rotationBloc(c);
  }
}
