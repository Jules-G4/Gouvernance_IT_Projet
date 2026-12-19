/**
 * Moteur de compréhension de Jules (chantier D-099), SANS IA et SANS hasard : fonctions pures et déterministes.
 *  - normalisation : casse, accents, ponctuation ; mots vides retirés ; pluriels ramenés au singulier ;
 *  - synonymes et fautes courantes : une table fermée (« vacances » = congé, « supprimer » = annuler…) puis une distance d'édition bornée ;
 *  - score de proximité entre la question et chaque formulation d'un sujet (mesure F : mots trouvés / mots de la formulation et de la question) ;
 *  - à score proche entre deux sujets : une question de précision à deux choix (c'est `departager`).
 * Le texte tapé n'est lu que pour choisir un sujet : il n'est ni transmis à un service ni journalisé.
 */
import { normaliser } from "@/lib/recherche";

/** Mots sans valeur pour reconnaître un sujet (articles, pronoms, verbes d'aide à la question). */
const VIDES = new Set([
  "le", "la", "les", "l", "un", "une", "des", "du", "de", "d", "au", "aux", "a", "en", "et", "ou", "o", "u", "je", "j", "tu", "t", "il", "elle", "on", "nous", "vous",
  "me", "m", "te", "se", "s", "moi", "toi", "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses", "ce", "c", "cet", "cette", "ces", "que", "qu", "y", "n", "ne",
  "est", "es", "suis", "sont", "ai", "as", "ete", "etre", "faut", "comment", "quoi", "quel", "quelle", "quels", "quelles", "puis", "peux", "peut", "veux", "veut", "dois", "doit",
  "pour", "par", "sur", "dans", "avec", "svp", "stp", "il", "plait", "si", "alors", "bien", "tres", "vraiment", "jules", "voudrais", "souhaite", "aimerais",
]);

/** Synonymes et fautes courantes : mot tapé (sans accent, sans pluriel) → mot de référence. Table fermée. */
const SYNONYMES: Record<string, string> = {
  vacance: "conge", repos: "conge", conger: "conge", congee: "conge", conje: "conge", conget: "conge",
  prendre: "poser", demander: "poser", deposer: "poser", reserver: "poser",
  cree: "creer", creation: "creer", creez: "creer", crer: "creer",
  accepter: "valider", approuver: "valider", validation: "valider", validee: "valider",
  rejeter: "refuser", ecarter: "refuser", refus: "refuser", declin: "refuser",
  supprimer: "annuler", arreter: "annuler", retirer: "annuler", abandonner: "annuler", annulation: "annuler",
  deplacer: "avancer", progresser: "avancer", faire: "faire",
  salarie: "collaborateur", employe: "collaborateur", personnel: "collaborateur", subordonne: "collaborateur", equipier: "collaborateur",
  responsable: "manager", n1: "manager", chef: "manager", superieur: "manager", hierarchique: "manager",
  rh: "rh", drh: "rh", ressource: "rh",
  postuler: "candidater", postule: "candidater",
  telecharger: "exporter", imprimer: "exporter", export: "exporter",
  planifier: "fixer", convoquer: "fixer",
  charger: "importer", import: "importer", deposez: "importer",
  trouver: "chercher", retrouver: "chercher", rechercher: "chercher", recherche: "chercher",
  absent: "absence", abscence: "absence", abcence: "absence", absance: "absence",
  entretiens: "entretien", entretient: "entretien", entreitien: "entretien",
  recrutement: "recrutement", recrutemnt: "recrutement",
  ofre: "offre", ofres: "offre", oofre: "offre",
  candidat: "candidat", candidate: "candidat", candidature: "candidature",
  dashboard: "tableau",
  rajouter: "ajouter", saisir: "ajouter", enregistrer: "ajouter", inscrire: "ajouter", renseigner: "ajouter",
  sauvegarder: "garder", conserver: "garder", stocker: "garder", mettre: "mettre",
  consulter: "voir", afficher: "voir", visualiser: "voir", acceder: "voir",
  dossier: "fiche", rdv: "entretien", rendez: "entretien",
  limite: "echeance", delai: "echeance", signifie: "signifier", signifier: "signifier", correspondre: "signifier", dire: "signifier",
  marche: "fonctionner", fonctionne: "fonctionner", fonctionnement: "fonctionner",
  analyser: "analyser", analyse: "analyser", lire: "analyser", lu: "analyser", detecter: "analyser", detecte: "analyser",
  score: "correspondance", pourcentage: "correspondance", taux: "correspondance",
  indicateur: "statistique", chiffre: "statistique", stat: "statistique",
  canau: "canal", fermer: "cloturer", terminer: "cloturer", clore: "cloturer", cloture: "cloturer",
  lancer: "creer", ouvrir: "ouvrir",
  offboarder: "offboarding", offboard: "offboarding", onboarder: "onboarding", onboard: "onboarding", offbording: "offboarding", onbording: "onboarding", ofboarding: "offboarding",
  demission: "depart", demissionner: "depart", quitter: "depart", partir: "depart", sortie: "depart", retraite: "depart",
  buddy: "parrain", marraine: "parrain", parrainer: "parrain", parrainage: "parrain",
  cooptation: "recommander", coopter: "recommander", recommandation: "recommander",
  arrivant: "recrue", annonce: "offre", curriculum: "cv", equipement: "materiel", ordinateur: "materiel",
  recruter: "recrutement", recrute: "recrutement", recrutez: "recrutement", embaucher: "integrer", embauche: "integrer", integration: "integrer", integre: "integrer",
  programmer: "fixer", organiser: "fixer", caler: "fixer", evaluer: "noter", evaluation: "noter",
  publier: "publier", poster: "publier", diffuser: "publier", diffusion: "publier",
  epingler: "favori", epingle: "favori", accompagnateur: "parrain", tuteur: "parrain", tutrice: "parrain", referent: "parrain",
  batir: "creer", construire: "creer", concevoir: "creer", fabriquer: "creer", bouger: "avancer", glisser: "avancer",
  amie: "recommander", ami: "recommander", copain: "recommander", copine: "recommander", connaissance: "recommander", informatique: "materiel",
  weekend: "week-end", samedi: "week-end", dimanche: "week-end",
  ferie: "ferie", ferier: "ferie", feriee: "ferie",
};

/** Sans accent ni majuscule, en mots simples (« l'offre » donne « l », « offre »). */
export function jetonsBruts(texte: string): string[] {
  return normaliser(texte).split(/[^\p{L}\p{N}+]+/u).filter(Boolean).map((x) => x.replace(/\+/g, ""));
}

/** Ramène un mot à sa forme de référence : pluriel retiré, synonyme et faute courante remplacés. */
function canonique(m: string): string {
  let x = m;
  if (x.length > 3 && /[sx]$/.test(x)) x = x.slice(0, -1);
  return SYNONYMES[x] ?? x;
}

/** Mots significatifs d'un texte : sans mots vides, ramenés à leur forme de référence. */
export function jetons(texte: string): string[] {
  return jetonsBruts(texte).filter((x) => !VIDES.has(x)).map(canonique).filter((x) => x !== "" && !VIDES.has(x));
}

/** Distance d'édition de Levenshtein (insertion, suppression, remplacement), arrêtée dès qu'elle dépasse `max`. */
export function distance(a: string, b: string, max = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prec = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let mini = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prec[j] + 1, cur[j - 1] + 1, prec[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < mini) mini = cur[j];
    }
    if (mini > max) return max + 1;
    prec = cur;
  }
  return prec[b.length];
}

/** Deux mots sont « le même » s'ils sont égaux, ou si une faute de frappe bornée les sépare (mots de 5 lettres et plus, ou de 4 lettres de même initiale). */
export function memeMot(a: string, b: string): boolean {
  if (a === b) return true;
  const court = Math.min(a.length, b.length);
  const long = Math.max(a.length, b.length);
  if (court < 4 || /^\d+$/.test(a) || /^\d+$/.test(b)) return false;
  if (long >= 9) return distance(a, b, 2) <= 2;
  if (court >= 5) return distance(a, b, 1) <= 1;
  return a[0] === b[0] && distance(a, b, 1) <= 1;
}

/**
 * D-660 : poids des mots. Un mot rare dans l'ensemble des formulations (« linkedin », « vivier », « dpae ») compte plus qu'un mot qui revient partout
 * (« candidat », « offre », « entretien ») : sans cela, deux mots communs suffisaient à proposer une mauvaise fiche. Sans calibrage, tous les poids valent 1.
 */
let POIDS: ReadonlyMap<string, number> | null = null;
export function calibrer(formulations: readonly (readonly string[])[]): void {
  const df = new Map<string, number>();
  for (const f of formulations) for (const m of new Set(f)) df.set(m, (df.get(m) ?? 0) + 1);
  const n = formulations.length;
  POIDS = new Map([...df].map(([m, d]) => [m, 1 + Math.log(1 + n / d) / 4]));
}
const poids = (m: string): number => POIDS?.get(m) ?? 1;

/** Proximité entre une question et une formulation, de 0 à 1 (mesure F pondérée des mots trouvés). */
export function proximite(question: readonly string[], formulation: readonly string[]): number {
  if (question.length === 0 || formulation.length === 0) return 0;
  const pris = new Set<number>();
  let trouves = 0;
  let nb = 0;
  let trouvesQ = 0;
  for (const t of formulation) {
    const i = question.findIndex((q, k) => !pris.has(k) && memeMot(q, t));
    if (i >= 0) { pris.add(i); trouves += poids(t); trouvesQ += poids(question[i]); nb++; }
  }
  if (trouves === 0) return 0;
  const totalQ = question.reduce((s, q) => s + poids(q), 0);
  const totalF = formulation.reduce((s, f) => s + poids(f), 0);
  const precision = trouvesQ / totalQ;
  const rappel = trouves / totalF;
  const f1 = (2 * precision * rappel) / (precision + rappel);
  // un seul mot en commun ne désigne jamais un sujet à lui seul (sauf question et formulation d'un seul mot) : le plafond reste sous SEUIL
  return nb === 1 && (question.length >= 2 || formulation.length >= 2) ? Math.min(f1, 0.69) : f1;
}

export const SEUIL = 0.72;
export const SEUIL_PRECISION = 0.5;
const ECART_EGALITE = 0.04;

export interface Candidat<T> { valeur: T; formulations: readonly string[] }
export interface Classe<T> { valeur: T; score: number }

/** Candidats classés du plus proche au moins proche (à score égal, l'ordre de la liste), sans ceux qui n'ont aucun mot commun. */
export function classer<T>(texte: string, candidats: readonly Candidat<T>[]): Classe<T>[] {
  const q = jetons(texte);
  if (q.length === 0) return [];
  return candidats
    .map((c, ordre) => ({ valeur: c.valeur, ordre, score: Math.max(0, ...c.formulations.map((f) => proximite(q, jetons(f)))) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.ordre - b.ordre)
    .map(({ valeur, score }) => ({ valeur, score }));
}

export type Decision<T> =
  | { type: "sujet"; valeur: T; score: number }
  | { type: "precision"; choix: [T, T] }
  | { type: "rien" };

/**
 * Décision : un sujet net (score assez haut et sans égal), une précision à deux choix (deux sujets proches, ou un seul mot vague proche de deux sujets),
 * ou rien. `retenir` écarte les sujets qu'on ne peut pas proposer en choix (hors rôle ou hors vue).
 */
export function departager<T>(classes: readonly Classe<T>[], retenir: (v: T) => boolean = () => true): Decision<T> {
  const [premier, second] = classes;
  if (!premier) return { type: "rien" };
  if (premier.score >= SEUIL) {
    const egal = second && second.score >= SEUIL && premier.score - second.score <= ECART_EGALITE;
    if (!egal) return { type: "sujet", valeur: premier.valeur, score: premier.score };
    return (retenir(premier.valeur) ? paire(classes, retenir) : null) ?? { type: "sujet", valeur: premier.valeur, score: premier.score };
  }
  if (premier.score >= SEUIL_PRECISION && second && second.score >= SEUIL_PRECISION) return paire(classes, retenir) ?? { type: "rien" };
  return { type: "rien" };
}

function paire<T>(classes: readonly Classe<T>[], retenir: (v: T) => boolean): Decision<T> | null {
  const bons = classes.filter((c) => c.score >= SEUIL_PRECISION && retenir(c.valeur));
  return bons.length >= 2 ? { type: "precision", choix: [bons[0].valeur, bons[1].valeur] } : null;
}

/** Variante choisie de façon déterministe à partir du texte (aucun hasard : serveur et navigateur donnent le même résultat). */
export function indiceVariante(texte: string, n: number): number {
  let h = 7;
  for (const c of jetonsBruts(texte).join(" ")) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return n <= 1 ? 0 : h % n;
}
