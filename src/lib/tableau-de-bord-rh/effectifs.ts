/**
 * Tableau de bord « Effectifs » de l'accueil RH (D-142, RG-TBRH-17 à 21) : fonctions pures, testées dans tests/tableau-de-bord-effectifs.test.ts.
 * Format inspiré du modèle fourni par Elsa PAYAN (bandeau, chiffre clé, tuiles de graphiques, filtres en boutons) et adapté au SIRH.
 *
 * Protection (inchangée, RG-TBRH-06) : toute répartition passe par `decouper` (seuil de 5 personnes, ligne « Autres (effectifs réduits) ») ;
 * si la population filtrée compte moins de 5 personnes, AUCUNE répartition n'est donnée (« effectif trop réduit »), seulement ce fait.
 * Jamais de nom, d'identifiant, de salaire ni de solde. Le navigateur n'envoie que des codes de filtre, relus ici (valeur inconnue ignorée).
 */
import { ajouterJours, type DateIso } from "@/lib/absences/calendrier";
import { decouper, estActif, SEUIL, type Decoupage } from "./calculs";

export interface PersonneEffectif {
  id: number; dateNaissance: DateIso | null; dateEmbauche: DateIso; dateFin: DateIso | null;
  typeContrat: string; codeService: string; categorie: string; taux: number;
}

/** Libellés des directions (codes service du CSV, D-005). */
export const DIRECTIONS: { code: string; libelle: string }[] = [
  { code: "RH", libelle: "Ressources humaines" }, { code: "IT", libelle: "Informatique" }, { code: "COMPTA", libelle: "Comptabilité" },
  { code: "VENTES", libelle: "Ventes" }, { code: "LOG", libelle: "Logistique" }, { code: "MKT", libelle: "Marketing" },
  { code: "JUR", libelle: "Juridique" }, { code: "DIR", libelle: "Direction" }, { code: "ACHAT", libelle: "Achats" },
];
export const CONTRATS = ["CDI", "CDD", "Alternance", "Stage", "Freelance"] as const;
export const STATUTS = ["Employé", "TAM", "Cadre", "Non déterminée"] as const;
export const TEMPS = [{ code: "plein", libelle: "Temps plein" }, { code: "partiel", libelle: "Temps partiel" }] as const;
export const ANCIENNETES = [
  { code: "0-1", libelle: "Moins d'1 an", min: 0, max: 1 }, { code: "1-3", libelle: "1 à 3 ans", min: 1, max: 3 },
  { code: "3-5", libelle: "3 à 5 ans", min: 3, max: 5 }, { code: "5-10", libelle: "5 à 10 ans", min: 5, max: 10 },
  { code: "10+", libelle: "10 ans et plus", min: 10, max: 999 },
] as const;
export const AGES = [
  { code: "-25", libelle: "Moins de 25 ans", min: 0, max: 25 }, { code: "25-34", libelle: "25 à 34 ans", min: 25, max: 35 },
  { code: "35-44", libelle: "35 à 44 ans", min: 35, max: 45 }, { code: "45-54", libelle: "45 à 54 ans", min: 45, max: 55 },
  { code: "55+", libelle: "55 ans et plus", min: 55, max: 999 },
] as const;

export interface FiltreEffectifs { directions: string[]; contrats: string[]; statuts: string[]; temps: string[]; anciennetes: string[]; ages: string[] }
export type CleFiltre = keyof FiltreEffectifs;
export const FILTRE_VIDE: FiltreEffectifs = { directions: [], contrats: [], statuts: [], temps: [], anciennetes: [], ages: [] };

const VALEURS: Record<CleFiltre, readonly string[]> = {
  directions: DIRECTIONS.map((d) => d.code), contrats: CONTRATS, statuts: STATUTS, temps: TEMPS.map((t) => t.code),
  anciennetes: ANCIENNETES.map((a) => a.code), ages: AGES.map((a) => a.code),
};
export const CLES_FILTRE = Object.keys(VALEURS) as CleFiltre[];

/** RG-TBRH-18 : lit les codes de l'adresse ; une valeur inconnue est ignorée (jamais d'erreur ni de trace de valeur). */
export function lireFiltreEffectifs(brut: Partial<Record<string, unknown>>): FiltreEffectifs {
  const f = { ...FILTRE_VIDE };
  for (const k of CLES_FILTRE) {
    const v = brut[k];
    const l = Array.isArray(v) ? v : typeof v === "string" && v !== "" ? v.split(",") : [];
    f[k] = [...new Set(l.filter((x): x is string => typeof x === "string" && VALEURS[k].includes(x)))];
  }
  return f;
}
/** Adresse d'un filtre (codes seulement). */
export function versRechercheEffectifs(f: FiltreEffectifs): string {
  const q = new URLSearchParams();
  for (const k of CLES_FILTRE) if (f[k].length) q.set(k, f[k].join(","));
  return q.toString();
}
/** Filtre obtenu en cochant / décochant une valeur (bouton de filtre). */
export function basculerFiltre(f: FiltreEffectifs, k: CleFiltre, v: string): FiltreEffectifs {
  return { ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] };
}

/** Années révolues entre deux dates (anniversaire compris). */
export function anneesRevolues(depuis: DateIso, jour: DateIso): number {
  let n = Number(jour.slice(0, 4)) - Number(depuis.slice(0, 4));
  if (jour.slice(5) < depuis.slice(5)) n--;
  return n;
}
const tranche = <T extends { code: string; min: number; max: number }>(t: readonly T[], annees: number) => t.find((x) => annees >= x.min && annees < x.max)?.code ?? null;
export const trancheAnciennete = (p: PersonneEffectif, jour: DateIso) => tranche(ANCIENNETES, anneesRevolues(p.dateEmbauche, jour));
export const trancheAge = (p: PersonneEffectif, jour: DateIso) => (p.dateNaissance ? tranche(AGES, anneesRevolues(p.dateNaissance, jour)) : null);
export const tempsDe = (p: PersonneEffectif) => (p.taux >= 1 ? "plein" : "partiel");

/** RG-TBRH-18 : personnes actives au jour J qui passent les filtres (ET entre filtres, OU dans un filtre). */
export function populationFiltree(personnes: readonly PersonneEffectif[], f: FiltreEffectifs, jour: DateIso): PersonneEffectif[] {
  const ok = (l: string[], v: string | null) => l.length === 0 || (v !== null && l.includes(v));
  return personnes.filter((p) => estActif(p, jour)
    && ok(f.directions, p.codeService) && ok(f.contrats, p.typeContrat) && ok(f.statuts, p.categorie) && ok(f.temps, tempsDe(p))
    && ok(f.anciennetes, trancheAnciennete(p, jour)) && ok(f.ages, trancheAge(p, jour)));
}

function compterPar<T extends string>(population: readonly PersonneEffectif[], cle: (p: PersonneEffectif) => T | null, ordre: readonly { code: T; libelle: string }[]): Decoupage {
  const n = new Map<string, number>();
  for (const p of population) { const k = cle(p); if (k !== null) n.set(k, (n.get(k) ?? 0) + 1); }
  // ordre fixe (jamais un classement) ; les modalités inconnues de la liste sont comptées sous leur code
  const connues = ordre.map((o) => ({ libelle: o.libelle, nombre: n.get(o.code) ?? 0 }));
  const autres = [...n].filter(([k]) => !ordre.some((o) => o.code === k)).map(([k, v]) => ({ libelle: k, nombre: v }));
  return decouper([...connues, ...autres]);
}

export interface TableauEffectifs {
  jour: DateIso;
  filtre: FiltreEffectifs;
  /** Effectif actif filtré ; null si moins de 5 personnes (le nombre exact n'est pas donné). */
  effectif: number | null;
  tropReduit: boolean;
  entrees12Mois: number | null;
  partCadres: number | null;
  directions: Decoupage; contrats: Decoupage; statuts: Decoupage; temps: Decoupage; anciennetes: Decoupage; ages: Decoupage;
}

/** RG-TBRH-19 : tuiles du tableau « Effectifs », toutes calculées sur la même population filtrée. */
export function tableauEffectifs(personnes: readonly PersonneEffectif[], brut: Partial<Record<string, unknown>>, jour: DateIso): TableauEffectifs {
  const filtre = lireFiltreEffectifs(brut);
  const pop = populationFiltree(personnes, filtre, jour);
  const tropReduit = pop.length > 0 && pop.length < SEUIL;
  const vide: Decoupage = pop.length === 0 ? { statut: "vide" } : { statut: "trop_reduit" };
  const masque = pop.length < SEUIL;
  const ilYA1An = ajouterJours(jour, -365);
  const cadres = pop.filter((p) => p.categorie === "Cadre").length;
  return {
    jour, filtre, tropReduit,
    effectif: masque ? null : pop.length,
    entrees12Mois: masque ? null : pop.filter((p) => p.dateEmbauche > ilYA1An && p.dateEmbauche <= jour).length,
    partCadres: masque ? null : Math.round((cadres / pop.length) * 1000) / 10,
    directions: masque ? vide : compterPar(pop, (p) => p.codeService, DIRECTIONS),
    contrats: masque ? vide : compterPar(pop, (p) => p.typeContrat, CONTRATS.map((c) => ({ code: c, libelle: c }))),
    statuts: masque ? vide : compterPar(pop, (p) => p.categorie, STATUTS.map((c) => ({ code: c, libelle: c }))),
    temps: masque ? vide : compterPar(pop, tempsDe, TEMPS),
    anciennetes: masque ? vide : compterPar(pop, (p) => trancheAnciennete(p, jour), ANCIENNETES),
    ages: masque ? vide : compterPar(pop, (p) => trancheAge(p, jour), AGES),
  };
}

/** D-398 : intitulés lisibles des filtres de l'export (jamais les clés techniques « directions », « ages »…). */
export const LIBELLE_FILTRE: Record<CleFiltre, string> = {
  directions: "Direction", contrats: "Type de contrat", statuts: "Statut", temps: "Temps de travail", anciennetes: "Ancienneté", ages: "Tranche d'âge",
};
const LIBELLES_VALEUR: Record<CleFiltre, readonly { code: string; libelle: string }[]> = {
  directions: DIRECTIONS, contrats: CONTRATS.map((c) => ({ code: c, libelle: c })), statuts: STATUTS.map((c) => ({ code: c, libelle: c })),
  temps: TEMPS, anciennetes: ANCIENNETES, ages: AGES,
};
/** Valeurs d'un filtre en clair (« Informatique », « Cadre, TAM »), « Tous » si aucune. */
export function valeurFiltreLisible(k: CleFiltre, codes: readonly string[]): string {
  if (!codes.length) return "Tous";
  return codes.map((c) => LIBELLES_VALEUR[k].find((x) => x.code === c)?.libelle ?? c).join(", ");
}
const dateFrExport = (iso: string) => iso.split("-").reverse().join("/");

/**
 * Lignes d'export (RG-TBRH-21, D-398) : une ligne par valeur affichée, même protection que l'écran. Rubriques et intitulés en clair ;
 * une répartition qui n'apprend rien (une seule valeur, ou « Autres » seul) est dite en une ligne, comme à l'écran, au lieu d'afficher « Autres » seul.
 */
export function lignesExportEffectifs(t: TableauEffectifs): { tuile: string; libelle: string; valeur: number | string }[] {
  const l: { tuile: string; libelle: string; valeur: number | string }[] = [
    { tuile: "Filtres", libelle: "Date de référence", valeur: dateFrExport(t.jour) },
    ...CLES_FILTRE.map((k) => ({ tuile: "Filtres", libelle: LIBELLE_FILTRE[k], valeur: valeurFiltreLisible(k, t.filtre[k]) })),
    { tuile: "Chiffres clés", libelle: "Effectif actif", valeur: t.effectif ?? "Effectif trop réduit" },
    { tuile: "Chiffres clés", libelle: "Entrées sur 12 mois", valeur: t.entrees12Mois ?? "—" },
    { tuile: "Chiffres clés", libelle: "Part de cadres (%)", valeur: t.partCadres ?? "—" },
  ];
  const ajouter = (tuile: string, d: Decoupage) => {
    if (d.statut !== "ok") return;
    if (tuileUtile(d)) { for (const x of d.lignes) l.push({ tuile, libelle: x.libelle, valeur: x.nombre }); return; }
    if (d.tranches) { for (const t of d.tranches) l.push({ tuile, libelle: `${t.libelle} (part)`, valeur: t.texte }); return; }
    const nommee = d.lignes.find((x) => !x.regroupe);
    if (nommee && d.lignes.length === 1) l.push({ tuile, libelle: `Tous : ${nommee.libelle}`, valeur: nommee.nombre });
    else l.push({ tuile, libelle: "Non détaillé (groupes de moins de 5 personnes)", valeur: "—" });
  };
  ajouter("Répartition par direction", t.directions); ajouter("Répartition par type de contrat", t.contrats); ajouter("Répartition par statut", t.statuts);
  ajouter("Répartition par temps de travail", t.temps); ajouter("Répartition par ancienneté", t.anciennetes); ajouter("Répartition par tranche d'âge", t.ages);
  return l;
}

/**
 * D-155 (retour d'Elsa PAYAN : « des infos ne sont plus bonnes, elles doivent disparaître ») : une tuile n'est affichée que si elle
 * apprend quelque chose, c'est-à-dire au moins 2 lignes dont au moins une valeur nommée. Masquées : une seule ligne (100 % d'une
 * valeur, souvent celle du filtre), « Autres (effectifs réduits) » seul, ou une répartition non affichable (vide, moins de 5 personnes).
 */
export function tuileUtile(d: Decoupage): boolean {
  return d.statut === "ok" && d.lignes.length >= 2 && d.lignes.some((l) => !l.regroupe);
}

/**
 * D-156 (retour d'Elsa PAYAN : « je devrais voir si j'ai que des gens d'un seul et même âge ; ne les mets même pas en gros ») :
 * une répartition sans graphique reste dite en une ligne discrète. Valeur unique → « Tous : CDI (7) » ; « Autres » seul → la répartition
 * n'est pas détaillée (groupes de moins de 5 personnes, RG-TBRH-06) ; vide ou moins de 5 personnes → rien (message général).
 */
export function resumeTuile(d: Decoupage): string | null {
  if (d.statut !== "ok" || tuileUtile(d)) return null;
  if (d.tranches) return d.tranches.map((t) => `${t.libelle} : ${t.texte}`).join(" ; ");
  const nommee = d.lignes.find((l) => !l.regroupe);
  if (nommee && d.lignes.length === 1) return `tous : ${nommee.libelle} (${nommee.nombre})`;
  return "non détaillé (groupes de moins de 5 personnes)";
}

