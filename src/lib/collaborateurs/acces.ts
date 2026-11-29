/**
 * Périmètre, vues et recherche : FONCTIONS PURES (aucun accès réseau ni base), testées dans
 * tests/collaborateurs-acces.test.ts.
 *
 * Règles : RG-GTA-95 à 99 (vues), RG-GTA-100 à 102 (recherche), RG-GTA-142 et D-130 (équipe du manager,
 * qui remplace la ligne hiérarchique de D-006 pour la lecture),
 * D-024 (inactifs réservés au RH_ADMIN), D-032 (le calcul traverse les managers inactifs),
 * D-060 (champs, 2 à 50 caractères, 8 suggestions, plafond 10).
 *
 * Principe de sécurité : la vue ne peut que RÉDUIRE les droits, jamais les élargir (RG-GTA-98).
 */
import { estActif } from "@/lib/import/moteur";
import { correspondRecherche } from "@/lib/recherche";

export type Profil = "RH_ADMIN" | "MANAGER" | "COLLABORATEUR";
export type Vue = "rh" | "manager" | "collaborateur";
export const VUES: readonly Vue[] = ["rh", "manager", "collaborateur"];

/** Structure minimale de l'organisation : identifiants et liens hiérarchiques, aucune donnée personnelle. */
export interface Noeud {
  id: number;
  idManager: number | null;
  profil: Profil;
  dateEmbauche: string;
  dateFin: string | null;
}

export const noeudActif = (n: Noeud, dateRef: string) =>
  estActif({ date_embauche: n.dateEmbauche, date_fin_contrat: n.dateFin }, dateRef);

// ---------------------------------------------------------------------------
// Ligne hiérarchique complète (D-006, D-032)
// N'ouvre AUCUN droit de lecture depuis D-130 : sert seulement aux contrôles de conflit d'intérêts (RG-INT).
// ---------------------------------------------------------------------------

/**
 * Personnes ACTIVES placées sous `idManager`, directement ou non. Le calcul TRAVERSE les managers
 * inactifs (1094 voit 1001 à travers 1006 inactif), mais n'inclut jamais un inactif. Sans boucle infinie.
 * La personne elle-même n'est jamais incluse.
 */
export function ligneHierarchique(idManager: number, noeuds: readonly Noeud[], dateRef: string): Set<number> {
  const enfants = new Map<number, Noeud[]>();
  for (const n of noeuds) {
    if (n.idManager === null || n.idManager === n.id) continue;
    const liste = enfants.get(n.idManager);
    if (liste) liste.push(n);
    else enfants.set(n.idManager, [n]);
  }
  const resultat = new Set<number>();
  const vus = new Set<number>([idManager]);
  const pile = [idManager];
  while (pile.length) {
    const courant = pile.pop()!;
    for (const e of enfants.get(courant) ?? []) {
      if (vus.has(e.id)) continue;
      vus.add(e.id);
      if (noeudActif(e, dateRef)) resultat.add(e.id);
      pile.push(e.id); // on descend aussi à travers un inactif
    }
  }
  return resultat;
}

// ---------------------------------------------------------------------------
// Équipe du manager (RG-GTA-142, D-130) : périmètre de LECTURE d'un manager
// ---------------------------------------------------------------------------

/** Un « valideur possible » est actif et a le profil MANAGER ou RH_ADMIN (RG-GTA-72 point 2). */
const estValideurPossible = (n: Noeud, dateRef: string) =>
  noeudActif(n, dateRef) && (n.profil === "MANAGER" || n.profil === "RH_ADMIN");

/**
 * Manager « ordinaire » d'une personne (RG-GTA-72 points 1 à 3) : son `id_manager` s'il est valideur possible,
 * sinon on remonte (en traversant les managers inactifs ou au profil COLLABORATEUR) jusqu'au premier valideur
 * possible. `null` si la chaîne n'en trouve pas (pas de manager, manager absent de la base, boucle).
 */
export function managerOrdinaire(personne: Noeud, parId: ReadonlyMap<number, Noeud>, dateRef: string): number | null {
  const vus = new Set<number>([personne.id]);
  let idM = personne.idManager;
  while (idM !== null && !vus.has(idM)) {
    vus.add(idM);
    const m = parId.get(idM);
    if (!m) return null;
    if (estValideurPossible(m, dateRef)) return m.id;
    idM = m.idManager;
  }
  return null;
}

/**
 * Équipe ACTIVE de `idManager` (RG-GTA-142) : les personnes actives dont il est le manager ordinaire, c'est-à-dire
 * ses subordonnés directs, plus ceux d'un manager direct inactif qui remontent jusqu'à lui (repli D-024).
 * Les subordonnés d'un subordonné actif n'en font PAS partie (CDC §5.1). La personne elle-même n'est jamais incluse.
 */
export function equipeDe(idManager: number, noeuds: readonly Noeud[], dateRef: string): Set<number> {
  const parId = new Map(noeuds.map((n) => [n.id, n]));
  const equipe = new Set<number>();
  for (const n of noeuds) {
    if (n.id === idManager || !noeudActif(n, dateRef)) continue;
    if (managerOrdinaire(n, parId, dateRef) === idManager) equipe.add(n.id);
  }
  return equipe;
}

// ---------------------------------------------------------------------------
// Vues (RG-GTA-95)
// ---------------------------------------------------------------------------

export interface PersonneConnectee {
  id: number;
  profil: Profil;
}

/** Vues auxquelles la personne a droit AUJOURD'HUI (profil relu en base, jamais envoyé par le navigateur). */
export function vuesDisponibles(moi: PersonneConnectee, noeuds: readonly Noeud[], dateRef: string): Vue[] {
  if (moi.profil === "COLLABORATEUR") return ["collaborateur"];
  if (moi.profil === "MANAGER") return ["manager", "collaborateur"];
  // RH_ADMIN : vue manager seulement si son équipe (RG-GTA-142) n'est pas vide
  const aEquipe = equipeDe(moi.id, noeuds, dateRef).size > 0;
  return aEquipe ? ["rh", "manager", "collaborateur"] : ["rh", "collaborateur"];
}

/** Vue de départ à la connexion : la plus « haute » (RG-GTA-97). */
export function vueParDefaut(profil: Profil): Vue {
  return profil === "RH_ADMIN" ? "rh" : profil === "MANAGER" ? "manager" : "collaborateur";
}

export const estVue = (v: unknown): v is Vue => typeof v === "string" && (VUES as readonly string[]).includes(v);

export type ResolutionVue =
  | { ok: true; vue: Vue }
  | { ok: false; raison: "vue_changee" | "vue_inconnue"; repli: Vue };

/**
 * Vérifie la vue enregistrée côté serveur contre les vues autorisées.
 * - Aucune vue enregistrée (nouvelle session) : vue par défaut du profil.
 * - Vue enregistrée devenue non autorisée : refus « vue changée », repli sur la vue par défaut (RGPD §3.3 point 4).
 */
export function resoudreVue(enregistree: unknown, disponibles: readonly Vue[], profil: Profil): ResolutionVue {
  const defaut = disponibles.includes(vueParDefaut(profil)) ? vueParDefaut(profil) : disponibles[0] ?? "collaborateur";
  if (enregistree === undefined || enregistree === null) return { ok: true, vue: defaut };
  if (!estVue(enregistree)) return { ok: false, raison: "vue_inconnue", repli: defaut };
  if (!disponibles.includes(enregistree)) return { ok: false, raison: "vue_changee", repli: defaut };
  return { ok: true, vue: enregistree };
}

/**
 * Profil « effectif » d'une vue : ce que la personne peut faire dans cette vue (RG-GTA-98). Ne s'applique qu'APRÈS
 * revalidation de la vue contre le profil réel : la vue ne peut que réduire les droits, jamais les élargir.
 */
export const profilDeVue = (vue: Vue): Profil => (vue === "rh" ? "RH_ADMIN" : vue === "manager" ? "MANAGER" : "COLLABORATEUR");

/**
 * Les droits de la vue RH (import, suivi des imports, incohérences, délégation, corrections, exports RH) sont-ils actifs ?
 * Il faut ÊTRE un RH_ADMIN (profil relu en base) ET être en vue RH. Une vue enregistrée absente = vue par défaut (RH pour un
 * RH_ADMIN) ; toute autre vue enregistrée (manager, collaborateur, valeur inconnue) retire les droits RH (ANO-003, RG-GTA-98 point 3).
 */
export function droitsRhActifs(profil: Profil, vueEnregistree: unknown): boolean {
  if (profil !== "RH_ADMIN") return false;
  return vueEnregistree === undefined || vueEnregistree === null || vueEnregistree === "rh";
}

/** Changement de vue demandé : accepté seulement si la vue fait partie des vues autorisées. */
export function peutChangerVers(demandee: unknown, disponibles: readonly Vue[]): demandee is Vue {
  return estVue(demandee) && disponibles.includes(demandee);
}

// ---------------------------------------------------------------------------
// Périmètre (RG-GTA-98, 100)
// ---------------------------------------------------------------------------

export type Perimetre =
  | { genre: "aucun" }
  /** Toute l'entreprise (vue RH). Les inactifs n'y sont trouvés que sur demande ; leur fiche reste ouvrable par le RH_ADMIN. */
  | { genre: "entreprise"; inclureInactifs: boolean }
  /** Ensemble fermé de personnes ACTIVES. */
  | { genre: "ids"; ids: ReadonlySet<number> };

export interface EntreePerimetre {
  moi: PersonneConnectee;
  vue: Vue;
  noeuds: readonly Noeud[];
  dateRef: string;
  /** Case « Inclure les inactifs » : ignorée hors vue RH. */
  inclureInactifs?: boolean;
}

/**
 * Périmètre effectif = le plus petit entre le rôle réel et la vue (RG-GTA-98).
 * Un rôle qui ne donne pas droit à la vue demandée n'ouvre rien : aucun périmètre.
 */
export function calculerPerimetre(e: EntreePerimetre): Perimetre {
  const { moi, vue } = e;
  if (vue === "rh") {
    return moi.profil === "RH_ADMIN" ? { genre: "entreprise", inclureInactifs: e.inclureInactifs === true } : { genre: "aucun" };
  }
  if (vue === "manager") {
    if (moi.profil === "COLLABORATEUR") return { genre: "aucun" };
    const equipe = equipeDe(moi.id, e.noeuds, e.dateRef); // RG-GTA-142 : son équipe + sa propre fiche
    equipe.add(moi.id);
    return { genre: "ids", ids: equipe };
  }
  return { genre: "ids", ids: new Set([moi.id]) }; // vue collaborateur : sa fiche seulement
}

/** La personne peut-elle faire une recherche ? Jamais en vue collaborateur (RG-GTA-100 point 3). */
export const peutRechercher = (moi: PersonneConnectee, vue: Vue) =>
  (vue === "rh" && moi.profil === "RH_ADMIN") || (vue === "manager" && moi.profil !== "COLLABORATEUR");

/** La fiche est-elle lisible ? `actif` = statut de la cible au jour J. Un inactif n'est ouvert que par la vue RH (D-024). */
export function peutLireFiche(p: Perimetre, cibleId: number, cibleActive: boolean): boolean {
  if (p.genre === "aucun") return false;
  if (p.genre === "entreprise") return true;
  return cibleActive && p.ids.has(cibleId);
}

// ---------------------------------------------------------------------------
// Recherche (RG-GTA-101, 102 ; D-060)
// ---------------------------------------------------------------------------

export const MIN_CARACTERES = 2;
export const MAX_CARACTERES = 50;
export const SUGGESTIONS_AFFICHEES = 8;
export const PLAFOND_SERVEUR = 10;
export const LIMITE_PAR_MINUTE = 60;

export type ControleTerme = { ok: true; terme: string } | { ok: false; raison: "trop_court" | "trop_long" };

/** 2 caractères minimum (un chiffre seul reste permis : identifiant) ; 50 au plus. Espaces de bord retirés. */
export function controlerTerme(brut: unknown): ControleTerme {
  const terme = typeof brut === "string" ? brut.trim() : "";
  if (terme.length > MAX_CARACTERES) return { ok: false, raison: "trop_long" };
  if (terme.length >= MIN_CARACTERES || /^\d$/.test(terme)) return { ok: true, terme };
  return { ok: false, raison: "trop_court" };
}

/** Données minimales d'une personne pour la recherche (jamais salaire, naissance, soldes). */
export interface CandidatRecherche {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  intitulePoste: string;
  codeService: string;
  dateEmbauche: string;
  dateFin: string | null;
}

/** Ce que le navigateur reçoit : 5 champs, rien d'autre (REC-01). `inactif` seulement en vue RH avec la case cochée. */
export interface ResultatRecherche {
  id: number;
  nom: string;
  prenom: string;
  poste: string;
  service: string;
  inactif?: true;
  /** Vrai pour sa propre ligne (badge « Toi »). */
  toi?: true;
}

const sansArobase = (email: string) => email.split("@")[0] ?? "";

/**
 * Applique le périmètre PUIS la correspondance (début de mot, sans casse ni accents : src/lib/recherche.ts).
 * L'e-mail (partie avant « @ ») n'est cherché que par le RH_ADMIN en vue RH (D-060).
 * Ordre : identifiant exact, puis nom, puis prénom. Plafonné à PLAFOND_SERVEUR.
 */
export function rechercher(
  candidats: readonly CandidatRecherche[],
  terme: string,
  perimetre: Perimetre,
  vue: Vue,
  moiId: number,
  dateRef: string,
): { resultats: ResultatRecherche[]; plusDeResultats: boolean } {
  // Jamais de recherche en vue collaborateur, même si un périmètre était fourni par erreur (RG-GTA-100 point 3)
  if (perimetre.genre === "aucun" || vue === "collaborateur") return { resultats: [], plusDeResultats: false };
  const avecEmail = vue === "rh";
  const trouves = candidats
    .filter((c) => {
      const actif = estActif({ date_embauche: c.dateEmbauche, date_fin_contrat: c.dateFin }, dateRef);
      if (perimetre.genre === "entreprise") {
        if (!actif && !perimetre.inclureInactifs) return false;
      } else if (!actif || !perimetre.ids.has(c.id)) return false;
      const champs = [c.id, c.nom, c.prenom, c.intitulePoste, avecEmail ? sansArobase(c.email) : null];
      return correspondRecherche(champs, terme);
    })
    .sort((a, b) => {
      const exactA = String(a.id) === terme ? 0 : 1;
      const exactB = String(b.id) === terme ? 0 : 1;
      if (exactA !== exactB) return exactA - exactB;
      return a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }) ||
        a.prenom.localeCompare(b.prenom, "fr", { sensitivity: "base" }) ||
        a.id - b.id;
    });
  const plusDeResultats = trouves.length > PLAFOND_SERVEUR;
  const resultats = trouves.slice(0, PLAFOND_SERVEUR).map((c): ResultatRecherche => {
    const r: ResultatRecherche = { id: c.id, nom: c.nom, prenom: c.prenom, poste: c.intitulePoste, service: c.codeService };
    if (perimetre.genre === "entreprise" && !estActif({ date_embauche: c.dateEmbauche, date_fin_contrat: c.dateFin }, dateRef)) r.inactif = true;
    if (c.id === moiId && vue === "manager") r.toi = true;
    return r;
  });
  return { resultats, plusDeResultats };
}
