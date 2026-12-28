/**
 * Recherche par mots et filtres des candidatures (RG-FIL-01 à 17). SERVEUR UNIQUEMENT.
 * Ordre immuable : 1) limite de 30 recherches par minute (refus compris, RG-FIL-17) ; 2) droit, relu en base (rôle ET vue) ;
 * 3) PÉRIMÈTRE calculé par le serveur, appliqué AVANT tout critère (RG-FIL-01) ; 4) forme des critères ; 5) mots sensibles (RG-FIL-16) ;
 * 6) critères. Le navigateur n'envoie que des critères : jamais le rôle, la vue, l'auteur, ni le périmètre.
 * Les mots arrivent dans le corps d'une action serveur (POST) ; ils ne sont écrits NULLE PART : ni journal, ni console, ni trace (RG-FIL-11, 14).
 * La réponse ne contient jamais e-mail, téléphone, note, motif, CV ni aucun score ou rang (RG-FIL-04, 05).
 */
import { estDateIso } from "@/lib/absences/calendrier";
import { admin, echec, idOpaque, refuse, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { type DemandeFiltre, TRIS_CANDIDATURES } from "./filtre-codes";
import { competenceTrouvee, correspond, LIMITE_PAR_MINUTE, zonesCandidature, lireMots, motsSensibles } from "./mots";
import { questionsDeOffre } from "./questions-offre-serveur";
import { SEPARATEUR_CHOIX } from "./questions-offre";
import { accesCandidats, COLONNES, SOURCES, type Colonne, type StatutOffre } from "./regles";

// ---------------------------------------------------------------------------
// Briques communes (candidatures et vivier)
// ---------------------------------------------------------------------------
/** Vrai si la demande contient au moins un critère (mot, offre, étape, source, étiquette, dates, tri autre que le défaut). */
export function aUnCritere(d: unknown): boolean {
  if (!d || typeof d !== "object") return false;
  const o = d as Record<string, unknown>;
  const plein = (v: unknown) => (Array.isArray(v) ? v.length > 0 : typeof v === "string" ? v.trim() !== "" : v !== undefined && v !== null);
  return ["mots", "offres", "offreId", "etapes", "sources", "etiquettes", "du", "au", "reponses"].some((k) => plein(o[k])) || (typeof o.tri === "string" && o.tri !== "" && o.tri !== "nom");
}

/**
 * RG-FIL-17 : 30 recherches par 60 secondes glissantes (ANO-FIL-02) et par personne (tous onglets, toutes vues), refus compris. Le compteur est propre à la recherche.
 * Limiteur indisponible : refus par prudence. Une seule ligne de journal par minute et par personne, sans mot.
 */
export async function recherchePermise(ctx: CtxRec, compter: boolean): Promise<boolean> {
  if (!compter) return true;
  let permis = false;
  try {
    const a = admin();
    const r = await a.rpc("consommer_debit_glissant", { p_cle: `recherche:${ctx.moi.id}`, p_max: LIMITE_PAR_MINUTE });
    permis = !r.error && r.data === true;
    if (!permis) {
      const premiere = await a.rpc("consommer_debit", { p_cle: `recherche-trace:${ctx.moi.id}`, p_max: 1 });
      if (premiere.data === true) await a.rpc("rec_tracer", { p_evenement: "acces_refuse", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_offre: null, p_carte: null, p_detail: "recherche:debit" });
    }
  } catch {
    permis = false; // limiteur indisponible : refus
  }
  return permis;
}

/** Contrôle de forme et de sensibilité des mots (RG-FIL-02, 16). Le mot n'est jamais écrit dans le journal, seulement le code « fil_mot_exclu ». */
export async function controlerMots(ctx: CtxRec, brut: unknown, tracer: (code: string) => Promise<void>): Promise<{ mots: string[] } | Echec> {
  const l = lireMots(brut);
  if (!l.ok) return echec(l.code);
  if (l.mots.length && motsSensibles(l.mots)) {
    await tracer("mot_exclu:recherche");
    return echec("FIL_MOT_SENSIBLE");
  }
  return { mots: l.mots };
}

const tableau = (v: unknown): string[] | null => (v === undefined || v === null ? [] : Array.isArray(v) && v.length <= 30 && v.every((x) => typeof x === "string") ? (v as string[]) : null);

/** Dates facultatives, bornes incluses ; « du » doit être antérieur ou égal à « au » (RG-FIL-06 point 2). */
export function lireDates(d: DemandeFiltre): { du: string | null; au: string | null } | Echec {
  const lire = (v: unknown) => (v === undefined || v === null || v === "" ? null : estDateIso(v) ? (v as string) : false);
  const du = lire(d.du);
  const au = lire(d.au);
  if (du === false || au === false) return echec("FIL_CRITERE");
  if (du && au && du > au) return echec("FIL_DATES");
  return { du, au };
}

// ---------------------------------------------------------------------------
// Périmètre
// ---------------------------------------------------------------------------
interface OffrePerimetre { id: string; intitule: string; statut: StatutOffre; ouverte: boolean }

/**
 * Les offres dont la personne peut voir les candidatures, calculées EN BASE à chaque demande (RG-FIL-01) : RH_ADMIN en vue RH = toutes les offres hors
 * Brouillon ; MANAGER en vue manager = ses offres rattachées ; tout autre = aucune. Le supérieur hiérarchique n'a aucun accès (RG-REC-08).
 */
async function offresDuPerimetre(ctx: CtxRec): Promise<OffrePerimetre[]> {
  const o = await admin().from("offres_emploi").select("id, intitule, id_manager, statut").limit(5000);
  if (o.error) throw new Error("offres");
  return ((o.data ?? []) as { id: string; intitule: string; id_manager: number | null; statut: StatutOffre }[])
    .filter((x) => accesCandidats({ id: ctx.moi.id, profil: ctx.moi.profil }, ctx.vue, { idManager: x.id_manager, statut: x.statut }) !== null)
    .map((x) => ({ id: x.id, intitule: x.intitule, statut: x.statut, ouverte: x.statut === "publiee" }));
}

/** Avant tout : rôle et vue. Le collaborateur, un RH en vue manager ou collaborateur : refus identique, tracé en code. */
/** D-240 : RH en vue RH, ou manager en vue manager (périmètre = ses offres) : la page « Candidats » et l'onglet leur sont ouverts. */
export const aDroit = (ctx: CtxRec) => ctx.estRh || (ctx.moi.profil === "MANAGER" && ctx.vue === "manager");

interface LigneBrute { id: string; numero?: string | null; offre_id: string; nom: string; prenom: string; date_candidature: string; source: string; colonne: Colonne; competences: string[]; competences_cv?: string[] | null }

async function candidaturesDe(ids: string[]): Promise<LigneBrute[]> {
  const res: LigneBrute[] = [];
  for (let i = 0; i < ids.length; i += 100) {
    const c = await admin().from("candidatures").select("id, numero, offre_id, nom, prenom, date_candidature, source, colonne, competences, competences_cv").in("offre_id", ids.slice(i, i + 100)).limit(20000);
    if (c.error) throw new Error("candidatures");
    res.push(...((c.data ?? []) as LigneBrute[]));
  }
  return res;
}

// ---------------------------------------------------------------------------
// Vue « toutes les candidatures » (RG-FIL-08)
// ---------------------------------------------------------------------------
export interface LigneCandidature {
  id: string; /** D-645 : CAN-AAAA-NNNN */ numero?: string | null; nom: string; prenom: string; offreId: string; offre: string; etape: Colonne; dateCandidature: string; source: string;
  /** Vrai si l'offre est Publiée : la fiche garde ses contrôles habituels (RG-REC-02). */
  ouverte: boolean;
  /** D-600 : libellé de la compétence qui correspond à la saisie (jamais le texte du CV), seulement si une saisie est faite. */
  competence?: string | null;
}
export interface ListeCandidatures {
  lignes: LigneCandidature[];
  /** M : candidatures du périmètre (RG-FIL-10). */
  total: number;
  /** Offres proposées au filtre « Offre » : celles du périmètre seulement. */
  offres: { id: string; intitule: string }[];
}
export type ReponseCandidatures = { statut: "ok"; liste: ListeCandidatures } | Refus | Echec;

const comparerNom = (a: { nom: string; prenom: string }, b: { nom: string; prenom: string }) =>
  a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }) || a.prenom.localeCompare(b.prenom, "fr", { sensitivity: "base" });
/** RG-FIL-05 : deux tris seulement, jamais de pertinence. */
export function trierLignes<T extends { nom: string; prenom: string; dateCandidature: string }>(l: T[], tri: string): T[] {
  const copie = [...l];
  if (tri === "date_asc") return copie.sort((a, b) => (a.dateCandidature < b.dateCandidature ? -1 : a.dateCandidature > b.dateCandidature ? 1 : comparerNom(a, b)));
  if (tri === "date_desc") return copie.sort((a, b) => (a.dateCandidature < b.dateCandidature ? 1 : a.dateCandidature > b.dateCandidature ? -1 : comparerNom(a, b)));
  return copie.sort((a, b) => comparerNom(a, b) || (a.dateCandidature < b.dateCandidature ? -1 : a.dateCandidature > b.dateCandidature ? 1 : 0));
}

interface CriteresCandidatures { mots: string[]; etapes: string[]; sources: string[]; du: string | null; au: string | null; tri: string }

/** Forme des critères autres que l'offre (RG-FIL-06 point 3 : valeur hors liste = refus). */
function lireCriteres(d: DemandeFiltre, kanban: boolean): Omit<CriteresCandidatures, "mots"> | Echec {
  const etapes = tableau(d.etapes);
  const sources = tableau(d.sources);
  if (etapes === null || sources === null) return echec("FIL_CRITERE");
  if (etapes.some((e) => !(COLONNES as readonly string[]).includes(e)) || sources.some((s) => !(SOURCES as readonly string[]).includes(s))) return echec("FIL_CRITERE");
  if (kanban && etapes.length) return echec("FIL_CRITERE"); // le Kanban montre déjà les étapes (RG-FIL-07)
  const dates = lireDates(d);
  if ("statut" in dates) return dates;
  const tri = typeof d.tri === "string" && d.tri !== "" ? d.tri : "nom";
  if (!(TRIS_CANDIDATURES as readonly string[]).includes(tri)) return echec("FIL_CRITERE");
  return { etapes, sources, du: dates.du, au: dates.au, tri };
}

const retient = (l: LigneBrute, c: CriteresCandidatures) =>
  (c.etapes.length === 0 || c.etapes.includes(l.colonne)) && (c.sources.length === 0 || c.sources.includes(l.source))
  && (!c.du || l.date_candidature >= c.du) && (!c.au || l.date_candidature <= c.au)
  && correspond(c.mots, zonesCandidature(l));

/** Garde commune : limite, droit, périmètre. Renvoie le périmètre ou la réponse de refus à rendre telle quelle. */
async function ouvrirPerimetre(ctx: CtxRec, demande: unknown): Promise<{ perimetre: OffrePerimetre[]; d: DemandeFiltre } | Refus | Echec> {
  if (!(await recherchePermise(ctx, !aDroit(ctx) || aUnCritere(demande)))) return echec("FIL_DEBIT");
  if (!aDroit(ctx)) { await tracerRefus(ctx, "recherche:sans_droit", null, null); return refuse; }
  const d: DemandeFiltre = demande && typeof demande === "object" ? (demande as DemandeFiltre) : {};
  return { perimetre: await offresDuPerimetre(ctx), d };
}

/**
 * RG-FIL-01 point 5 : toute offre demandée doit appartenir au périmètre. Inconnue, de forme invalide ou hors périmètre : MÊME refus ; si l'une
 * des offres demandées est refusée, TOUT est refusé. La trace ne contient aucun identifiant ni nom.
 */
async function offresDemandees(ctx: CtxRec, brut: unknown, perimetre: OffrePerimetre[]): Promise<string[] | Refus> {
  if (brut === undefined || brut === null) return [];
  const ok = Array.isArray(brut) && brut.length <= 30 && brut.every((x) => idOpaque(x) && perimetre.some((p) => p.id === x));
  if (!ok) { await tracerRefus(ctx, "recherche:perimetre", null, null); return refuse; }
  return brut as string[];
}

/** Liste des candidatures du périmètre, filtrée. Les identifiants d'offre et les critères viennent du navigateur ; le périmètre, jamais. */
export async function rechercherCandidatures(ctx: CtxRec, demande: unknown): Promise<ReponseCandidatures> {
  const g = await ouvrirPerimetre(ctx, demande);
  if ("statut" in g) return g;
  const { perimetre, d } = g;
  const offres = await offresDemandees(ctx, d.offres, perimetre);
  if ("statut" in offres) return offres;
  const crit = lireCriteres(d, false);
  if ("statut" in crit) return crit;
  const m = await controlerMots(ctx, d.mots, (code) => tracerRefus(ctx, code, null, null));
  if ("statut" in m) return m;
  const criteres: CriteresCandidatures = { ...crit, mots: m.mots };
  // Le périmètre d'abord (lecture limitée aux offres du périmètre), puis seulement les critères.
  const brutes = await candidaturesDe(perimetre.map((p) => p.id));
  const parOffre = new Map(perimetre.map((p) => [p.id, p]));
  const lignes = trierLignes(
    brutes.filter((l) => (offres.length === 0 || offres.includes(l.offre_id)) && retient(l, criteres)).map((l): LigneCandidature => ({
      id: l.id, numero: l.numero ?? null, nom: l.nom, prenom: l.prenom, offreId: l.offre_id, offre: parOffre.get(l.offre_id)?.intitule ?? "", etape: l.colonne,
      dateCandidature: l.date_candidature, source: l.source, ouverte: parOffre.get(l.offre_id)?.ouverte ?? false,
      ...(criteres.mots.length ? { competence: competenceTrouvee(criteres.mots, [...(l.competences ?? []), ...(l.competences_cv ?? [])]) } : {}),
    })),
    criteres.tri,
  );
  return {
    statut: "ok",
    liste: { lignes, total: brutes.length, offres: perimetre.map((p) => ({ id: p.id, intitule: p.intitule })).sort((a, b) => a.intitule.localeCompare(b.intitule, "fr")) },
  };
}

// ---------------------------------------------------------------------------
// Kanban d'une offre (RG-FIL-07) : le serveur ne renvoie que les identifiants des cartes retenues
// ---------------------------------------------------------------------------
export type ReponseKanbanFiltre = { statut: "ok"; retenus: string[]; total: number } | Refus | Echec;

/**
 * D-403 (RG-FIL-19) : filtre sur les réponses aux questions à choix de l'offre. Forme contrôlée (5 questions au plus, rang d'une question À CHOIX de CETTE offre,
 * positions valides) ; le navigateur n'envoie que des positions, le texte des réponses est relu côté serveur. ET entre questions, OU entre réponses d'une question.
 */
export async function lireFiltreReponses(offreId: string, brut: unknown): Promise<{ rang: number; textes: string[] }[] | Echec> {
  if (brut === undefined || brut === null) return [];
  if (!Array.isArray(brut) || brut.length > 5) return echec("FIL_CRITERE");
  if (brut.length === 0) return [];
  const questions = await questionsDeOffre(offreId).catch(() => null);
  if (!questions) return echec("FIL_CRITERE");
  const res: { rang: number; textes: string[] }[] = [];
  for (const x of brut) {
    const o = x as { rang?: unknown; options?: unknown };
    const q = questions.find((y) => y.rang === o?.rang && y.genre !== "texte");
    if (!q || !Array.isArray(o.options) || o.options.length === 0 || o.options.length > 20 || res.some((r) => r.rang === q.rang)) return echec("FIL_CRITERE");
    if (!o.options.every((i) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < q.options.length)) return echec("FIL_CRITERE");
    res.push({ rang: q.rang, textes: (o.options as number[]).map((i) => q.options[i]) });
  }
  return res;
}

/** Identifiants des cartes dont les réponses satisfont TOUS les filtres (une carte sans réponse à une question filtrée n'est pas retenue). */
async function cartesRepondant(ids: string[], filtres: { rang: number; textes: string[] }[]): Promise<Set<string>> {
  if (filtres.length === 0) return new Set(ids);
  const reponses = new Map<string, Map<number, string[]>>();
  for (let i = 0; i < ids.length; i += 100) {
    const r = await admin().from("reponses_candidature").select("candidature_id, rang, reponse").in("candidature_id", ids.slice(i, i + 100)).in("rang", filtres.map((f) => f.rang)).limit(5000);
    if (r.error) throw new Error("reponses");
    for (const x of r.data ?? []) {
      const m = reponses.get(x.candidature_id as string) ?? new Map<number, string[]>();
      m.set(x.rang as number, String(x.reponse).split(SEPARATEUR_CHOIX).map((t) => t.trim()));
      reponses.set(x.candidature_id as string, m);
    }
  }
  return new Set(ids.filter((id) => filtres.every((f) => (reponses.get(id)?.get(f.rang) ?? []).some((t) => f.textes.includes(t)))));
}

export async function rechercherDansKanban(ctx: CtxRec, offreId: unknown, demande: unknown): Promise<ReponseKanbanFiltre> {
  const g = await ouvrirPerimetre(ctx, demande);
  if ("statut" in g) return g;
  const { perimetre, d } = g;
  // une seule offre, du périmètre : inconnue ou hors périmètre = même refus
  const o = await offresDemandees(ctx, [offreId], perimetre);
  if ("statut" in o) return o;
  const crit = lireCriteres({ ...d, offres: undefined }, true);
  if ("statut" in crit) return crit;
  const m = await controlerMots(ctx, d.mots, (code) => tracerRefus(ctx, code, null, null));
  if ("statut" in m) return m;
  const criteres: CriteresCandidatures = { ...crit, mots: m.mots };
  const rep = await lireFiltreReponses(o[0], d.reponses);
  if ("statut" in rep) return rep;
  const brutes = await candidaturesDe([o[0]]);
  const apresReponses = await cartesRepondant(brutes.map((l) => l.id), rep);
  return { statut: "ok", retenus: brutes.filter((l) => apresReponses.has(l.id) && retient(l, criteres)).map((l) => l.id), total: brutes.length };
}
