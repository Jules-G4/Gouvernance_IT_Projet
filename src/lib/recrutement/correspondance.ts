/**
 * Correspondance entre le texte d'un CV et une offre (RG-REC-55 à 58) et extrait « Trouvé dans le CV » (RG-FIL-21) : fonctions PURES,
 * sans accès aux données, testées dans tests/correspondance-cv.test.ts. Décision D-140.
 * Le pourcentage est une AIDE À LA LECTURE (RG-REC-59) : il ne décide de rien ; il est toujours livré avec les mots trouvés et manquants.
 */
import { jetons, libelleSensible, normaliserTexte } from "./mots";

/** RG-REC-54 point 2 : texte gardé au plus. */
export const MAX_CARACTERES_CV = 50_000;
/** RG-FIL-21 point 2 : longueur maximale d'un extrait. */
export const LONGUEUR_EXTRAIT = 160;
/** RG-FIL-19 : seuils proposés au filtre « Correspondance ». */
export const SEUILS_CORRESPONDANCE = [25, 50, 75] as const;
export type Seuil = (typeof SEUILS_CORRESPONDANCE)[number];
export const estSeuil = (v: unknown): v is Seuil => typeof v === "number" && (SEUILS_CORRESPONDANCE as readonly number[]).includes(v);

/** RG-REC-57 : les quatre raisons d'un « Non calculé ». */
export type RaisonNonCalcule = "sans_cv" | "cv_lien" | "cv_illisible" | "offre_sans_mot_cle";
/** « en_cours » : le CV vient d'être déposé et son texte n'est pas encore lu (M-ACV-09). */
export type Correspondance =
  | { etat: "calcule"; pourcentage: number; trouves: string[]; manquants: string[] }
  | { etat: "non_calcule"; raison: RaisonNonCalcule }
  | { etat: "en_cours" };

/** Ce qu'une carte ou une ligne de liste reçoit (RG-REC-58 point 1) : jamais les mots trouvés ni le texte du CV (envoyés seulement avec la fiche). */
export type ResumeCorrespondance = { etat: "calcule"; pourcentage: number } | { etat: "non_calcule"; raison: RaisonNonCalcule } | { etat: "en_cours" };
export const resumer = (c: Correspondance): ResumeCorrespondance => (c.etat === "calcule" ? { etat: "calcule", pourcentage: c.pourcentage } : c);

/** RG-REC-56 point 2 : un « s » ou un « x » final est ignoré (des deux côtés), pour un mot de plus de 2 lettres. */
export const racine = (j: string): string => (j.length > 2 && /[sx]$/.test(j) ? j.slice(0, -1) : j);
const jetonsRacines = (t: string): string[] => jetons(t).map(racine);

/**
 * RG-REC-55 : mots-clés de référence = compétences de l'offre + `competences_cles` des titulaires actifs (« a|b|c »), doublons retirés après
 * normalisation (le premier libellé rencontré est gardé), libellés vides ou sensibles (RG-FIL-16) écartés. Aucune saisie du RH.
 */
export function motsClesReference(competencesOffre: readonly string[], competencesTitulaires: readonly string[]): string[] {
  const vus = new Set<string>();
  const res: string[] = [];
  const candidats = [...competencesOffre, ...competencesTitulaires.flatMap((c) => c.split("|"))];
  for (const brut of candidats) {
    const libelle = brut.trim();
    const cle = normaliserTexte(libelle);
    if (!cle || vus.has(cle) || libelleSensible(libelle)) continue;
    vus.add(cle);
    res.push(libelle);
  }
  return res;
}

/** Vrai si tous les mots du mot-clé figurent, dans l'ordre et côte à côte, comme mots entiers du CV (RG-REC-56 point 2). */
function contient(cv: readonly string[], motCle: readonly string[]): boolean {
  if (motCle.length === 0) return false;
  for (let i = 0; i + motCle.length <= cv.length; i++) {
    let ok = true;
    for (let k = 0; k < motCle.length; k++) if (cv[i + k] !== motCle[k]) { ok = false; break; }
    if (ok) return true;
  }
  return false;
}

/** RG-REC-56 point 3 : arrondi à l'entier le plus proche, 0,5 arrondi au-dessus. */
export const arrondiPourcentage = (trouves: number, total: number): number => Math.floor((trouves * 100) / total + 0.5);

/**
 * RG-REC-56 : pourcentage = mots-clés trouvés ÷ mots-clés de référence. Chaque mot-clé compte une fois. 0 trouvé = 0 % (calculé).
 * Aucun mot-clé : « Non calculé » (RG-REC-57), jamais 0 %.
 */
export function calculerCorrespondance(texteCv: string, motsCles: readonly string[]): Correspondance {
  if (motsCles.length === 0) return { etat: "non_calcule", raison: "offre_sans_mot_cle" };
  const cv = jetonsRacines(texteCv.slice(0, MAX_CARACTERES_CV));
  const trouves: string[] = [];
  const manquants: string[] = [];
  for (const m of motsCles) (contient(cv, jetonsRacines(m)) ? trouves : manquants).push(m);
  return { etat: "calcule", pourcentage: arrondiPourcentage(trouves.length, motsCles.length), trouves, manquants };
}

/** Ce que l'on sait du CV d'une candidature (ou d'une fiche du vivier) pour décider de l'état (RG-REC-57). */
export interface EtatCv {
  type: "pdf" | "lien" | null;
  /** Chemin du fichier enregistré sur la carte. */
  chemin: string | null;
  /** Texte lu pour ce MÊME chemin (null si pas encore lu). */
  lu: { chemin: string; lisible: boolean; texte: string } | null;
}

/** RG-REC-57 et 58 : état affiché pour une candidature, à partir de son CV et des mots-clés de l'offre. */
export function correspondanceCv(cv: EtatCv, motsCles: readonly string[]): Correspondance {
  if (cv.type === "lien") return { etat: "non_calcule", raison: "cv_lien" };
  if (cv.type !== "pdf" || !cv.chemin) return { etat: "non_calcule", raison: "sans_cv" };
  if (motsCles.length === 0) return { etat: "non_calcule", raison: "offre_sans_mot_cle" };
  if (!cv.lu || cv.lu.chemin !== cv.chemin) return { etat: "en_cours" };
  if (!cv.lu.lisible || jetons(cv.lu.texte).length === 0) return { etat: "non_calcule", raison: "cv_illisible" };
  return calculerCorrespondance(cv.lu.texte, motsCles);
}

/** RG-FIL-19 : une candidature passe le seuil seulement si elle est calculée et au moins égale au seuil. */
export const atteintSeuil = (c: Correspondance, seuil: Seuil | null): boolean => seuil === null || (c.etat === "calcule" && c.pourcentage >= seuil);
/** RG-FIL-19 point 2 : candidatures écartées par le seuil seulement parce qu'elles ne sont pas calculées (à signaler, jamais en silence). */
export const estNonCalculee = (c: Correspondance): boolean => c.etat !== "calcule";

/** RG-FIL-20 : tri « Correspondance (décroissante) », « Non calculé » à la fin ; à égalité, l'ordre reçu (le tri par défaut) est gardé. */
export function trierParCorrespondance<T>(lignes: readonly T[], lire: (l: T) => Correspondance): T[] {
  const cle = (l: T) => { const c = lire(l); return c.etat === "calcule" ? c.pourcentage : -1; };
  return lignes.map((l, i) => ({ l, i })).sort((a, b) => cle(b.l) - cle(a.l) || a.i - b.i).map((x) => x.l);
}

// ---------------------------------------------------------------------------
// RG-FIL-21 : recherche dans le texte du CV et extrait
// ---------------------------------------------------------------------------
/** Morceau d'extrait : `fort` = mot trouvé (affiché en gras, jamais seulement en couleur). Le texte est rendu comme du texte, jamais comme du HTML. */
export interface Morceau { texte: string; fort: boolean }

interface Mot { debut: number; fin: number; jeton: string }
function motsAvecPositions(texte: string): Mot[] {
  const res: Mot[] = [];
  for (const m of texte.matchAll(/[\p{L}\p{N}]+/gu)) {
    const jeton = normaliserTexte(m[0]);
    if (jeton) res.push({ debut: m.index ?? 0, fin: (m.index ?? 0) + m[0].length, jeton });
  }
  return res;
}

/** RG-FIL-03 appliquée au CV : chaque mot cherché doit être un mot du CV ou le début d'un mot du CV (tous les mots : ET). */
export function cvContientMots(texteCv: string, mots: readonly string[]): boolean {
  if (mots.length === 0) return false;
  const cv = jetons(texteCv.slice(0, MAX_CARACTERES_CV));
  return mots.every((m) => cv.some((j) => j.startsWith(m)));
}

/**
 * Extrait de LONGUEUR_EXTRAIT caractères au plus autour de la première occurrence d'un mot cherché, mots trouvés marqués « fort »,
 * « … » aux coupures. null si aucun mot n'est trouvé. Les blancs (retours à la ligne, tabulations) sont réduits à une espace.
 */
export function extraitCv(texteCv: string, mots: readonly string[]): Morceau[] | null {
  const texte = texteCv.slice(0, MAX_CARACTERES_CV).replace(/\s+/g, " ");
  const tous = motsAvecPositions(texte);
  const trouve = (m: Mot) => mots.some((x) => m.jeton.startsWith(x));
  const premier = tous.find(trouve);
  if (!premier) return null;
  const marge = Math.max(0, Math.floor((LONGUEUR_EXTRAIT - (premier.fin - premier.debut)) / 2));
  let debut = Math.max(0, premier.debut - marge);
  let fin = Math.min(texte.length, debut + LONGUEUR_EXTRAIT);
  debut = Math.max(0, fin - LONGUEUR_EXTRAIT);
  // ne pas couper un mot en deux
  while (debut > 0 && debut < premier.debut && /[\p{L}\p{N}]/u.test(texte[debut - 1])) debut++;
  while (fin < texte.length && fin > premier.fin && /[\p{L}\p{N}]/u.test(texte[fin])) fin--;
  const morceaux: Morceau[] = [];
  let curseur = debut;
  for (const m of tous) {
    if (m.debut < debut || m.fin > fin || !trouve(m)) continue;
    if (m.debut > curseur) morceaux.push({ texte: texte.slice(curseur, m.debut), fort: false });
    morceaux.push({ texte: texte.slice(m.debut, m.fin), fort: true });
    curseur = m.fin;
  }
  if (curseur < fin) morceaux.push({ texte: texte.slice(curseur, fin), fort: false });
  if (debut > 0) morceaux.unshift({ texte: "…", fort: false });
  if (fin < texte.length) morceaux.push({ texte: "…", fort: false });
  return morceaux.map((m, i, t) => (i === 0 && !m.fort ? { ...m, texte: m.texte.trimStart() } : i === t.length - 1 && !m.fort ? { ...m, texte: m.texte.trimEnd() } : m));
}
