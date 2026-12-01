/**
 * Services serveur : recherche, lecture de fiche, changement de vue.
 *
 * Ces fonctions ne connaissent ni Next.js ni Supabase : l'accès aux données, au journal, au limiteur
 * de débit et à la vue enregistrée est injecté (voir adaptateurs.ts). Elles sont ainsi testables avec
 * le CSV fictif (tests/collaborateurs-services.test.ts).
 *
 * ORDRE DES CONTRÔLES (RG-GTA-98, 99 ; D-049), toujours AVANT toute lecture de données personnelles :
 *   1. la personne est connectée, ACTIVE, et son rôle vient de la base (fourni par lireSession) ;
 *   2. un COLLABORATEUR est refusé immédiatement, sans rien lire ;
 *   3. limite de débit (recherche) ;
 *   4. structure de l'organisation (identifiants et liens hiérarchiques seulement, aucune donnée personnelle) ;
 *   5. la vue enregistrée côté serveur est revérifiée contre les vues autorisées aujourd'hui ;
 *   6. le périmètre est calculé ; ensuite seulement, lecture des données.
 * Le navigateur n'envoie JAMAIS la vue : elle est lue côté serveur (jamais URL, champ caché ni cookie cru).
 */
import {
  calculerPerimetre,
  controlerTerme,
  LIMITE_PAR_MINUTE,
  noeudActif,
  peutChangerVers,
  peutLireFiche,
  peutRechercher,
  rechercher,
  resoudreVue,
  vuesDisponibles,
  type CandidatRecherche,
  type Noeud,
  type PersonneConnectee,
  type ResultatRecherche,
  type Vue,
} from "./acces";
import { construireLigneListe, trierListe, type LigneListe, type LigneListeBrute, type NiveauListe, type NomManager } from "./liste";
import { champsModifiables, controlerModification, MESSAGES_MODIFICATION, type ChampModifiable } from "./modification";
import { construireFiche, estChampSensible, niveauLecture, type ChampSensible, type Fiche, type InfoManager, type LigneFiche, type NiveauLecture } from "./fiche";

export interface InfoManagerBrute {
  id: number;
  nom: string;
  prenom: string;
  dateEmbauche: string;
  dateFin: string | null;
}

/** Accès aux données : n'est appelé qu'après les contrôles ci-dessus. */
export interface Depot {
  /** Identifiants, managers, profils et dates : AUCUNE donnée personnelle. */
  structure(): Promise<Noeud[]>;
  /**
   * Champs de recherche de ces personnes seulement (null = toute l'entreprise). `actifsAu` (AAAA-MM-JJ) : la base
   * ne renvoie que les personnes actives à cette date (ANO-004 : le statut est filtré dans la requête, pas après coup).
   */
  candidats(ids: number[] | null, actifsAu?: string): Promise<CandidatRecherche[]>;
  fiche(id: number, niveau: NiveauLecture): Promise<LigneFiche | null>;
  manager(id: number): Promise<InfoManagerBrute | null>;
  /** Lignes de la liste (colonnes selon le niveau ; null = toute l'entreprise). */
  liste(ids: number[] | null, niveau: NiveauListe): Promise<LigneListeBrute[]>;
  /** Nom des managers cités (nom, prénom et dates seulement). */
  nomsManagers(ids: number[]): Promise<NomManager[]>;
  /** Une seule valeur sensible, lue seulement à la demande « Afficher » (RG-GTA-48). */
  valeurSensible(id: number, champ: ChampSensible): Promise<string | number | null>;
  /** D-164 : modification ET trace en une seule opération SQL (fonction `modifier_fiche_collaborateur`). Renvoie {ok} ou {code}. */
  modifier(cible: number, auteur: number, estRh: boolean, champs: Record<string, string | number | null>): Promise<{ ok: true; champs: number } | { ok: false; code: string }>;
}

export type EvenementAcces =
  | "limite_recherche"
  | "recherche_refusee"
  | "liste_refusee"
  | "fiche_refusee"
  | "vue_rh"
  | "vue_refusee"
  | "vue_changee"
  | "revelation"
  | "revelation_refusee"
  | "fiche_modifiee"
  | "fiche_modification_refusee";

/** Journal minimal : jamais le texte recherché, jamais un nom (P-10). */
export interface Journal {
  noter(auteurId: number, evenement: EvenementAcces, detail?: string): Promise<void>;
}

export interface Limiteur {
  /** Compte une demande ; renvoie false si la limite par minute est dépassée. */
  consommer(cle: string, max: number): Promise<boolean>;
}

export interface Contexte {
  moi: PersonneConnectee;
  /** Vue enregistrée côté serveur pour la session (undefined = nouvelle session). Jamais envoyée par le navigateur. */
  vueEnregistree: unknown;
  /** AAAA-MM-JJ, date du jour à Paris (D-014). */
  dateRef: string;
  depot: Depot;
  journal: Journal;
  limiteur: Limiteur;
  /** Faux si la vue n'a pas pu être enregistrée (ANO-007 : on ne répond jamais « ok » sans l'avoir fait). */
  enregistrerVue(vue: Vue): Promise<boolean>;
}

export const AUCUN_RESULTAT = "Aucun résultat.";

type Refus = { statut: "refuse" } | { statut: "vue_changee"; vue: Vue };

type Acces = { ok: true; vue: Vue; disponibles: Vue[]; noeuds: Noeud[] } | { ok: false; refus: Refus };

/** Étapes 4 et 5 : structure puis vue revérifiée. Un COLLABORATEUR ne déclenche aucune lecture. */
async function resoudreAcces(ctx: Contexte): Promise<Acces> {
  const noeuds = ctx.moi.profil === "COLLABORATEUR" ? [] : await ctx.depot.structure();
  const disponibles = vuesDisponibles(ctx.moi, noeuds, ctx.dateRef);
  const r = resoudreVue(ctx.vueEnregistree, disponibles, ctx.moi.profil);
  if (!r.ok) {
    await ctx.enregistrerVue(r.repli);
    await ctx.journal.noter(ctx.moi.id, "vue_changee");
    return { ok: false, refus: { statut: "vue_changee", vue: r.repli } };
  }
  return { ok: true, vue: r.vue, disponibles, noeuds };
}

// ---------------------------------------------------------------------------
// Vue active (RG-GTA-95 à 99)
// ---------------------------------------------------------------------------

export interface EtatVue {
  vue: Vue;
  disponibles: Vue[];
  /** La vue enregistrée n'était plus autorisée : retour à la vue par défaut (« Ta vue a changé »). */
  changee: boolean;
}

/** Vue à afficher (pastille, menus) : jamais une vue non autorisée. */
export async function etatVue(ctx: Contexte): Promise<EtatVue> {
  const noeuds = ctx.moi.profil === "COLLABORATEUR" ? [] : await ctx.depot.structure();
  const disponibles = vuesDisponibles(ctx.moi, noeuds, ctx.dateRef);
  const r = resoudreVue(ctx.vueEnregistree, disponibles, ctx.moi.profil);
  if (r.ok) return { vue: r.vue, disponibles, changee: false };
  await ctx.enregistrerVue(r.repli);
  return { vue: r.repli, disponibles, changee: true };
}

export type ReponseChangementVue = { statut: "ok"; vue: Vue } | { statut: "refuse" } | { statut: "erreur" };

/** Changement de vue : accepté seulement parmi les vues autorisées AUJOURD'HUI (RG-GTA-98 point 2). */
export async function changerVue(ctx: Contexte, demandee: unknown): Promise<ReponseChangementVue> {
  const noeuds = ctx.moi.profil === "COLLABORATEUR" ? [] : await ctx.depot.structure();
  const disponibles = vuesDisponibles(ctx.moi, noeuds, ctx.dateRef);
  if (!peutChangerVers(demandee, disponibles)) {
    // Seul le nom d'une vue connue ou « inconnue » est journalisé : jamais une valeur libre du navigateur.
    const connue = typeof demandee === "string" && ["rh", "manager", "collaborateur"].includes(demandee);
    await ctx.journal.noter(ctx.moi.id, "vue_refusee", connue ? (demandee as string) : "inconnue");
    return { statut: "refuse" };
  }
  if (!(await ctx.enregistrerVue(demandee))) return { statut: "erreur" };
  if (demandee === "rh") await ctx.journal.noter(ctx.moi.id, "vue_rh");
  return { statut: "ok", vue: demandee };
}

// ---------------------------------------------------------------------------
// Recherche (RG-GTA-100 à 102)
// ---------------------------------------------------------------------------

export type ReponseRecherche =
  | { statut: "ok"; resultats: ResultatRecherche[]; plusDeResultats: boolean }
  | { statut: "terme_court" }
  | { statut: "terme_long" }
  | { statut: "limite" }
  | Refus;

export async function rechercherCollaborateurs(
  ctx: Contexte,
  entree: { terme: unknown },
): Promise<ReponseRecherche> {
  // 2. Un COLLABORATEUR n'a aucune recherche : refus avant toute lecture (CT-REC-01)
  if (ctx.moi.profil === "COLLABORATEUR") {
    await ctx.journal.noter(ctx.moi.id, "recherche_refusee");
    return { statut: "refuse" };
  }
  const t = controlerTerme(entree.terme);
  if (!t.ok) return { statut: t.raison === "trop_court" ? "terme_court" : "terme_long" };

  // 3. 60 recherches par minute et par compte
  if (!(await ctx.limiteur.consommer(`recherche:${ctx.moi.id}`, LIMITE_PAR_MINUTE))) {
    await ctx.journal.noter(ctx.moi.id, "limite_recherche");
    return { statut: "limite" };
  }

  // 4-5. structure puis vue
  const a = await resoudreAcces(ctx);
  if (!a.ok) return a.refus;
  if (!peutRechercher(ctx.moi, a.vue)) {
    await ctx.journal.noter(ctx.moi.id, "recherche_refusee");
    return { statut: "refuse" };
  }

  // 6. périmètre, puis lecture des seuls champs de recherche des personnes du périmètre
  const perimetre = calculerPerimetre({
    moi: ctx.moi,
    vue: a.vue,
    noeuds: a.noeuds,
    dateRef: ctx.dateRef,
    inclureInactifs: true, // D-084 : le RH_ADMIN trouve toujours les inactifs (badge « Inactif ») ; le manager jamais (D-032, calcul du périmètre)
  });
  if (perimetre.genre === "aucun") return { statut: "refuse" };
  const ids = perimetre.genre === "ids" ? [...perimetre.ids] : null;
  const actifsAu = perimetre.genre === "entreprise" && !perimetre.inclureInactifs ? ctx.dateRef : undefined;
  const candidats = await ctx.depot.candidats(ids, actifsAu);
  const { resultats, plusDeResultats } = rechercher(candidats, t.terme, perimetre, a.vue, ctx.moi.id, ctx.dateRef);
  return { statut: "ok", resultats, plusDeResultats };
}

// ---------------------------------------------------------------------------
// Fiche (RG-GTA-103 réduite au Profil, D-057 ; D-032)
// ---------------------------------------------------------------------------

export type ReponseFiche = { statut: "ok"; fiche: Fiche; vue: Vue } | Refus;

type Ouverture =
  | { ok: true; id: number; vue: Vue; niveau: NiveauLecture; cibleActive: boolean; perimetre: ReturnType<typeof calculerPerimetre>; moiId: number }
  | { ok: false; refus: Refus };

/**
 * Contrôle commun à la lecture de fiche et à la révélation : rôle, vue, périmètre, statut de la cible.
 * Hors périmètre, inexistante, mal formée et inactive (pour un manager) : MÊME refus (CT-REC-10).
 */
async function ouvrirFiche(ctx: Contexte, idDemande: unknown, evenementRefus: EvenementAcces): Promise<Ouverture> {
  const texte = typeof idDemande === "number" ? String(idDemande) : idDemande;
  const refuserNeutre = async (): Promise<Ouverture> => {
    await ctx.journal.noter(ctx.moi.id, evenementRefus);
    return { ok: false, refus: { statut: "refuse" } };
  };
  if (typeof texte !== "string" || !/^[1-9]\d{0,8}$/.test(texte)) return refuserNeutre();
  const id = Number(texte);

  const a = await resoudreAcces(ctx);
  if (!a.ok) return { ok: false, refus: a.refus };
  const perimetre = calculerPerimetre({ moi: ctx.moi, vue: a.vue, noeuds: a.noeuds, dateRef: ctx.dateRef, inclureInactifs: true });

  // Statut de la cible : lu dans la structure (déjà chargée), jamais déduit d'un paramètre du navigateur.
  const cible = a.noeuds.find((n) => n.id === id);
  const cibleActive = cible ? noeudActif(cible, ctx.dateRef) : id === ctx.moi.id; // un collaborateur actif lit la sienne
  const autorise = peutLireFiche(perimetre, id, cibleActive) && (cible !== undefined || id === ctx.moi.id);
  if (!autorise) return refuserNeutre();
  return { ok: true, id, vue: a.vue, niveau: niveauLecture(a.vue), cibleActive, perimetre, moiId: ctx.moi.id };
}

/** Lit la fiche. Le périmètre est recontrôlé à chaque ouverture. */
export async function lireFiche(ctx: Contexte, idDemande: unknown): Promise<ReponseFiche> {
  const o = await ouvrirFiche(ctx, idDemande, "fiche_refusee");
  if (!o.ok) return o.refus;
  // D-163 : sa PROPRE fiche en vue manager est complète (e-mail, catégorie, formation, compétences) ; salaire et naissance restent masqués (RG-GTA-48 point 2)
  const propreEnVueManager = o.id === o.moiId && o.vue === "manager";
  const niveauLu: NiveauLecture = propreEnVueManager ? "soi" : o.niveau;
  const ligne = await ctx.depot.fiche(o.id, niveauLu);
  if (!ligne) {
    await ctx.journal.noter(ctx.moi.id, "fiche_refusee");
    return { statut: "refuse" };
  }
  // Manager : nom toujours (D-032) ; lien seulement si sa fiche est autorisée (RG-GTA-49)
  let manager: InfoManager | null = null;
  if (ligne.id_manager !== null) {
    const m = await ctx.depot.manager(ligne.id_manager);
    if (m) {
      const actifM = noeudActif({ id: m.id, idManager: null, profil: "MANAGER", dateEmbauche: m.dateEmbauche, dateFin: m.dateFin }, ctx.dateRef);
      manager = { id: m.id, nom: m.nom, prenom: m.prenom, actif: actifM, lien: peutLireFiche(o.perimetre, m.id, actifM) };
    }
  }
  const fiche = construireFiche(ligne, niveauLu, o.cibleActive, manager, ctx.dateRef);
  // D-164 : ce que la personne peut modifier, décidé ici (profil RH_ADMIN ET vue RH, ou sa propre fiche), jamais par le navigateur
  fiche.modifiables = [...champsModifiables({ estRhEnVueRh: ctx.moi.profil === "RH_ADMIN" && o.vue === "rh", estSoi: o.id === o.moiId })];
  if (propreEnVueManager) fiche.revelables = []; // aucune révélation en vue manager (reveler() refuse aussi côté serveur)
  return { statut: "ok", fiche, vue: o.vue };
}

export type ReponseModification =
  | { statut: "ok"; champs: number }
  | { statut: "echec"; message: string; champs?: Partial<Record<ChampModifiable, string>> }
  | Refus;

/**
 * Modification d'une fiche (D-164, RG-FIC-01 à 08) : mêmes contrôles de périmètre que la lecture ; droits relus ici (RH_ADMIN en vue RH :
 * tout sauf salaire, soldes, profil, identifiant ; chacun : e-mail, formation, compétences de SA fiche ; manager : rien sur les autres).
 * Refus de droit : même refus neutre, tracé sans valeur. Valeurs contrôlées (modification.ts) puis écrites et tracées par la base en une opération.
 */
export async function modifierFiche(ctx: Contexte, idDemande: unknown, champsBruts: unknown): Promise<ReponseModification> {
  const o = await ouvrirFiche(ctx, idDemande, "fiche_modification_refusee");
  if (!o.ok) return o.refus;
  const estRhEnVueRh = ctx.moi.profil === "RH_ADMIN" && o.vue === "rh";
  const autorises = champsModifiables({ estRhEnVueRh, estSoi: o.id === o.moiId });
  if (autorises.length === 0) {
    await ctx.journal.noter(ctx.moi.id, "fiche_modification_refusee");
    return { statut: "refuse" };
  }
  const r = controlerModification(champsBruts, autorises, ctx.dateRef);
  if (!r.ok) return { statut: "echec", message: r.global ?? "Corrige les champs signalés.", champs: r.erreurs };
  const e = await ctx.depot.modifier(o.id, ctx.moi.id, estRhEnVueRh, r.valeurs);
  if (!e.ok) {
    if (e.code === "FIC_DROIT" || e.code === "FIC_CHAMP_INTERDIT") await ctx.journal.noter(ctx.moi.id, "fiche_modification_refusee");
    return { statut: "echec", message: MESSAGES_MODIFICATION[e.code] ?? "La modification n'a pas pu être enregistrée. Rien n'a été modifié." };
  }
  return { statut: "ok", champs: e.champs };
}

export type ReponseRevelation = { statut: "ok"; champ: ChampSensible; valeur: string } | Refus;

/**
 * Clic « Afficher » (RG-GTA-48 point 4) : transmet UNE valeur sensible après les mêmes contrôles que la fiche.
 * Refusé pour un manager en vue manager. Trace SANS la valeur quand un RH_ADMIN affiche celle d'un autre (Q-17).
 */
export async function reveler(ctx: Contexte, idDemande: unknown, champ: unknown): Promise<ReponseRevelation> {
  if (!estChampSensible(champ)) {
    await ctx.journal.noter(ctx.moi.id, "revelation_refusee");
    return { statut: "refuse" };
  }
  const o = await ouvrirFiche(ctx, idDemande, "revelation_refusee");
  if (!o.ok) return o.refus;
  if (o.niveau === "manager") {
    await ctx.journal.noter(ctx.moi.id, "revelation_refusee");
    return { statut: "refuse" };
  }
  const v = await ctx.depot.valeurSensible(o.id, champ);
  if (v === null || v === undefined) return { statut: "refuse" };
  if (o.niveau === "rh" && o.id !== ctx.moi.id) {
    await ctx.journal.noter(ctx.moi.id, "revelation", `${champ === "salaire_brut_mensuel" ? "salaire" : "naissance"}:${o.id}`);
  }
  return { statut: "ok", champ, valeur: String(v) };
}

// ---------------------------------------------------------------------------
// Liste (RG-GTA-44, 46)
// ---------------------------------------------------------------------------

export type ReponseListe = { statut: "ok"; niveau: NiveauListe; lignes: LigneListe[]; vue: Vue } | Refus;

/**
 * Liste du périmètre : RH_ADMIN en vue RH (toute l'entreprise, actifs et inactifs : le filtre « Statut » est
 * à l'écran), MANAGER en vue manager (sa ligne active + lui). Jamais pour un COLLABORATEUR ni en vue collaborateur.
 * Seules les colonnes autorisées du niveau sont lues et envoyées.
 */
export async function listerCollaborateurs(ctx: Contexte): Promise<ReponseListe> {
  if (ctx.moi.profil === "COLLABORATEUR") {
    await ctx.journal.noter(ctx.moi.id, "liste_refusee");
    return { statut: "refuse" };
  }
  const a = await resoudreAcces(ctx);
  if (!a.ok) return a.refus;
  if (!peutRechercher(ctx.moi, a.vue)) {
    await ctx.journal.noter(ctx.moi.id, "liste_refusee");
    return { statut: "refuse" };
  }
  const perimetre = calculerPerimetre({ moi: ctx.moi, vue: a.vue, noeuds: a.noeuds, dateRef: ctx.dateRef, inclureInactifs: true });
  if (perimetre.genre === "aucun") return { statut: "refuse" };
  const niveau: NiveauListe = a.vue === "rh" ? "rh" : "manager";
  const brutes = await ctx.depot.liste(perimetre.genre === "ids" ? [...perimetre.ids] : null, niveau);
  const idsManagers = [...new Set(brutes.map((r) => r.id_manager).filter((x): x is number => x !== null))];
  const noms = new Map((idsManagers.length ? await ctx.depot.nomsManagers(idsManagers) : []).map((m) => [m.id, m]));
  const lignes = trierListe(brutes.map((r) => construireLigneListe(r, niveau, noms, ctx.moi.id, ctx.dateRef)));
  return { statut: "ok", niveau, lignes, vue: a.vue };
}
