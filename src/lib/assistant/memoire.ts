/**
 * Mémoire locale limitée de Jules (D-100, D-101, avis RGPD « Tiroir Jules, mémoire locale et accompagnement »).
 * Ce fichier ne contient AUCUNE logique serveur et ne dépend de rien : il est testé avec de faux « stockages ».
 *
 * Ce que le navigateur garde, et rien d'autre :
 *  - le fil de l'onglet (sessionStorage) : codes de fiche, et le texte FIXE de la réponse d'une fiche ;
 *  - 10 questions récentes au plus (localStorage) : un CODE et une date, 30 jours au plus.
 * Jamais : le texte tapé, une réponse de donnée (solde, noms…), une fiche sensible, un identifiant, un nom.
 *
 * Le stockage est une donnée NON FIABLE (la personne ou un script peut le modifier) : chaque lecture vérifie la forme, compare les codes à la
 * liste fermée proposée à CETTE personne (rôle et vue), vérifie le jeton d'affichage, supprime les entrées trop vieilles et efface le reste.
 * Le jeton d'affichage est une valeur aléatoire donnée par le serveur à chaque connexion : s'il change, c'est un autre compte, tout est purgé.
 */
export const CLE_RECENTES = "jules.tiroir.recentes";
export const CLE_FIL = "jules.tiroir.fil";
export const MAX_RECENTES = 10;
export const MAX_FIL = 20;
export const JOURS_MAX = 30;
const JOUR_MS = 86_400_000;

/** Ce qu'il faut d'un stockage du navigateur (Storage convient). */
export interface Stock { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
export interface Stocks { local: Stock | null; session: Stock | null }

/** Liste fermée des questions mémorisables pour CETTE personne : code → libellé de la question. Calculée par le serveur. */
export type Catalogue = ReadonlyMap<string, string>;
export const catalogueDepuis = (l: readonly { code: string; question: string }[]): Catalogue => new Map(l.map((x) => [x.code, x.question]));

export interface ContexteMemoire { jeton: string; vue: string; catalogue: Catalogue }
export interface Recente { c: string; d: string }
/** Entrée du fil conservée dans l'onglet : `k` vrai = réponse de donnée, jamais conservée (ni texte ni lignes). */
export interface EntreeFil { c: string; k: boolean; t?: string; l?: string[] }

export const jourIso = (t: number): string => new Date(t).toISOString().slice(0, 10);
const dateValide = (d: unknown): d is string => {
  if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = Date.parse(`${d}T00:00:00Z`);
  return Number.isFinite(t) && jourIso(t) === d; // « 2026-13-45 » ou « 2026-02-30 » ne sont pas des dates
};
const esc = (f: () => void) => { try { f(); } catch { /* stockage indisponible ou plein : la mémoire locale est un confort, jamais une obligation */ } };

/** Supprime tout ce que le tiroir a mis dans le navigateur (fil, récentes, jeton). */
export function purger(s: Stocks): void {
  esc(() => s.local?.removeItem(CLE_RECENTES));
  esc(() => s.session?.removeItem(CLE_FIL));
  esc(() => s.local?.removeItem(CLE_FIL)); // filet : une copie mal placée ne survit pas non plus
}

/** Stockages réels du navigateur (peuvent être absents : navigation privée, blocage). */
export function stocksNavigateur(): Stocks {
  let local: Stock | null = null;
  let session: Stock | null = null;
  try { local = window.localStorage; } catch { /* indisponible */ }
  try { session = window.sessionStorage; } catch { /* indisponible */ }
  return { local, session };
}
/** Purge appelée depuis n'importe quel écran (déconnexion, changement de vue, page de connexion). */
export const purgerNavigateur = (): void => purger(stocksNavigateur());

/** Lit le jeton d'affichage dans la chaîne des cookies (valeur aléatoire sans lien avec une identité). */
export function lireJetonCookie(cookies: string): string | null {
  const m = /(?:^|;\s*)jules_jeton=([0-9a-f-]{36})(?:;|$)/i.exec(cookies);
  return m ? m[1] : null;
}
export const jetonValide = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

type Enveloppe = { v: 1; jeton: string; vue: string; items: unknown[] };
/** Lit une enveloppe : null si absente ; purge TOUT si le jeton ou la vue ne correspondent pas (autre compte, autre vue) ; efface la clé si elle est illisible. */
function lireEnveloppe(s: Stocks, stock: Stock | null, cle: string, ctx: ContexteMemoire): Enveloppe | null {
  let brut: string | null = null;
  try { brut = stock?.getItem(cle) ?? null; } catch { return null; }
  if (brut === null) return null;
  let o: unknown;
  try { o = JSON.parse(brut); } catch { esc(() => stock?.removeItem(cle)); return null; }
  if (!o || typeof o !== "object" || Array.isArray(o)) { esc(() => stock?.removeItem(cle)); return null; }
  const e = o as Record<string, unknown>;
  if (e.v !== 1 || !Array.isArray(e.items) || typeof e.jeton !== "string" || typeof e.vue !== "string") { esc(() => stock?.removeItem(cle)); return null; }
  if (e.jeton !== ctx.jeton || e.vue !== ctx.vue) { purger(s); return null; }
  return { v: 1, jeton: e.jeton, vue: e.vue, items: e.items };
}
const ecrire = (stock: Stock | null, cle: string, ctx: ContexteMemoire, items: unknown[]) =>
  esc(() => { if (items.length === 0) stock?.removeItem(cle); else stock?.setItem(cle, JSON.stringify({ v: 1, jeton: ctx.jeton, vue: ctx.vue, items })); });

/** Questions récentes valides : forme vérifiée, code proposé à cette personne, date réelle, 30 jours au plus, 10 au plus. Le reste est effacé. */
export function lireRecentes(s: Stocks, ctx: ContexteMemoire, maintenant: number): Recente[] {
  const e = lireEnveloppe(s, s.local, CLE_RECENTES, ctx);
  if (!e) return [];
  const aujourdhui = jourIso(maintenant);
  const vus = new Set<string>();
  const bonnes: Recente[] = [];
  for (const x of e.items) {
    if (!x || typeof x !== "object" || Array.isArray(x)) continue;
    const { c, d } = x as Record<string, unknown>;
    if (typeof c !== "string" || !ctx.catalogue.has(c) || !dateValide(d) || vus.has(c)) continue;
    // âge en jours entiers (dates de jour, sans heure) : 30 jours gardés, 31 supprimés
    if (d > aujourdhui || (Date.parse(`${aujourdhui}T00:00:00Z`) - Date.parse(`${d}T00:00:00Z`)) / JOUR_MS > JOURS_MAX) continue;
    vus.add(c);
    bonnes.push({ c, d });
  }
  bonnes.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  const gardees = bonnes.slice(0, MAX_RECENTES);
  if (gardees.length !== e.items.length || JSON.stringify(gardees) !== JSON.stringify(e.items)) ecrire(s.local, CLE_RECENTES, ctx, gardees);
  return gardees;
}

/** Ajoute (ou remonte) une question récente, APRÈS une question posée. Un code que le serveur n'a pas déclaré mémorisable est refusé. */
export function enregistrerRecente(s: Stocks, ctx: ContexteMemoire, code: string, maintenant: number): Recente[] {
  if (!ctx.catalogue.has(code)) return lireRecentes(s, ctx, maintenant);
  const actuelles = lireRecentes(s, ctx, maintenant).filter((r) => r.c !== code);
  const nouvelles = [{ c: code, d: jourIso(maintenant) }, ...actuelles].slice(0, MAX_RECENTES);
  ecrire(s.local, CLE_RECENTES, ctx, nouvelles);
  return nouvelles;
}

const texteSur = (v: unknown, max: number): v is string => typeof v === "string" && v.length <= max;

/** Fil de l'onglet valide. Une réponse de donnée (`k`) perd son texte à la lecture, même si quelqu'un l'y a écrit. */
export function lireFil(s: Stocks, ctx: ContexteMemoire): EntreeFil[] {
  const e = lireEnveloppe(s, s.session, CLE_FIL, ctx);
  if (!e) return [];
  const bonnes: EntreeFil[] = [];
  for (const x of e.items.slice(0, MAX_FIL)) {
    if (!x || typeof x !== "object" || Array.isArray(x)) continue;
    const { c, k, t, l } = x as Record<string, unknown>;
    if (typeof c !== "string" || !ctx.catalogue.has(c) || typeof k !== "boolean") continue;
    if (k) { bonnes.push({ c, k: true }); continue; }
    const lignes = Array.isArray(l) && l.length <= 30 && l.every((z) => texteSur(z, 400)) ? (l as string[]) : [];
    bonnes.push({ c, k: false, ...(texteSur(t, 1500) ? { t } : {}), ...(lignes.length ? { l: lignes } : {}) });
  }
  if (bonnes.length !== e.items.length || JSON.stringify(bonnes) !== JSON.stringify(e.items)) ecrire(s.session, CLE_FIL, ctx, bonnes);
  return bonnes;
}

export function ecrireFil(s: Stocks, ctx: ContexteMemoire, entrees: readonly EntreeFil[]): void {
  const propres = entrees
    .filter((x) => ctx.catalogue.has(x.c))
    .slice(-MAX_FIL)
    .map((x) => (x.k ? { c: x.c, k: true } : { c: x.c, k: false, ...(x.t ? { t: x.t.slice(0, 1500) } : {}), ...(x.l?.length ? { l: x.l.slice(0, 30).map((z) => z.slice(0, 400)) } : {}) }));
  ecrire(s.session, CLE_FIL, ctx, propres);
}
