/**
 * D-330 (RG-PA-RAP-01 à 05) : constructeur de rapports de People analytics. Calcul PUR (aucune base, aucun navigateur).
 * Le RH choisit un jeu de données, une dimension (« par quoi regrouper ») et une mesure (« quoi calculer ») parmi des listes FERMÉES : aucune requête libre,
 * aucune colonne nominative. Confidentialité (RGPD, minimisation) : un groupe de moins de 5 personnes n'est jamais montré seul ; les petits groupes sont
 * réunis dans « Autres (moins de 5) », et ce regroupement est masqué s'il reste lui-même sous 5. Un salaire moyen n'est jamais calculé sous 5 personnes.
 */
export const SEUIL_RAPPORT = 5;

export type JeuRapport = "effectifs" | "recrutement";
export interface LigneEffectif { service: string; contrat: string; categorie: string; ancienneteAns: number; tempsPartiel: boolean; salaire: number; /** D-338 : âge en années révolues, absent si la date de naissance est inconnue. */ ageAns?: number }
export interface LigneRecrutement { source: string; etape: string; mois: string; service: string; integre: boolean; /** D-339 : réponse du candidat à l'offre envoyée, si elle est connue. */ reponse?: "acceptee" | "refusee" | null }

export interface DimensionDef<T> { code: string; libelle: string; cle: (l: T) => string; ordre?: readonly string[] }
export interface MesureDef<T> { code: string; libelle: string; unite: string; calcul: (g: T[]) => number | null }

const TRANCHES = ["Moins d'1 an", "1 à 3 ans", "3 à 5 ans", "5 à 10 ans", "10 ans et plus"] as const;
const AGES = ["Moins de 30 ans", "30 à 39 ans", "40 à 49 ans", "50 à 59 ans", "60 ans et plus"] as const;
/** D-338 (RG-PA-RAP-06) : tranche d'âge ; âge inconnu = « Non renseigné ». */
export const trancheAge = (age: number | undefined): string => (age === undefined || !Number.isFinite(age) || age < 0 ? "Non renseigné" : age < 30 ? AGES[0] : age < 40 ? AGES[1] : age < 50 ? AGES[2] : age < 60 ? AGES[3] : AGES[4]);
export const tranche = (ans: number): string => (ans < 1 ? TRANCHES[0] : ans < 3 ? TRANCHES[1] : ans < 5 ? TRANCHES[2] : ans < 10 ? TRANCHES[3] : TRANCHES[4]);
const moy = (v: number[]) => (v.length ? Math.round((v.reduce((s, x) => s + x, 0) / v.length) * 10) / 10 : null);

export const DIMENSIONS_EFFECTIFS: DimensionDef<LigneEffectif>[] = [
  { code: "service", libelle: "Service", cle: (l) => l.service || "Non renseigné" },
  { code: "contrat", libelle: "Type de contrat", cle: (l) => l.contrat || "Non renseigné" },
  { code: "categorie", libelle: "Catégorie", cle: (l) => l.categorie || "Non déterminée" },
  { code: "anciennete", libelle: "Ancienneté", cle: (l) => tranche(l.ancienneteAns), ordre: TRANCHES },
  { code: "age", libelle: "Tranche d'âge", cle: (l) => trancheAge(l.ageAns), ordre: [...AGES, "Non renseigné"] },
  { code: "temps", libelle: "Temps de travail", cle: (l) => (l.tempsPartiel ? "Temps partiel" : "Temps plein") },
];
export const MESURES_EFFECTIFS: MesureDef<LigneEffectif>[] = [
  { code: "effectif", libelle: "Effectif", unite: "personnes", calcul: (g) => g.length },
  { code: "anciennete_moyenne", libelle: "Ancienneté moyenne", unite: "ans", calcul: (g) => moy(g.map((l) => l.ancienneteAns)) },
  { code: "salaire_moyen", libelle: "Salaire brut mensuel moyen", unite: "€", calcul: (g) => moy(g.map((l) => l.salaire)) },
  { code: "part_55_plus", libelle: "Part des 55 ans et plus", unite: "%", calcul: (g) => { const c = g.filter((l) => l.ageAns !== undefined); return c.length ? Math.round((c.filter((l) => (l.ageAns as number) >= 55).length / c.length) * 1000) / 10 : null; } },
];
export const DIMENSIONS_RECRUTEMENT: DimensionDef<LigneRecrutement>[] = [
  { code: "source", libelle: "Source", cle: (l) => l.source || "Non renseignée" },
  { code: "etape", libelle: "Étape", cle: (l) => l.etape },
  { code: "mois", libelle: "Mois de candidature", cle: (l) => l.mois },
  { code: "service", libelle: "Service de l'offre", cle: (l) => l.service || "Non renseigné" },
];
export const MESURES_RECRUTEMENT: MesureDef<LigneRecrutement>[] = [
  { code: "candidatures", libelle: "Candidatures", unite: "candidatures", calcul: (g) => g.length },
  { code: "taux_integration", libelle: "Taux d'intégration", unite: "%", calcul: (g) => (g.length ? Math.round((g.filter((l) => l.integre).length / g.length) * 1000) / 10 : null) },
  { code: "taux_acceptation", libelle: "Taux d'acceptation des offres", unite: "%", calcul: (g) => tauxAcceptation(g) },
];

/** D-339 (RG-PA-RAP-07) : acceptées ÷ (acceptées + refusées) parmi les offres dont la réponse est connue ; null sous 5 réponses connues (seuil de RG-PA-RAP-02). */
export function tauxAcceptation(g: { reponse?: "acceptee" | "refusee" | null }[]): number | null {
  const a = g.filter((l) => l.reponse === "acceptee").length, r = g.filter((l) => l.reponse === "refusee").length;
  return a + r < SEUIL_RAPPORT ? null : Math.round((a / (a + r)) * 1000) / 10;
}

export interface LigneRapport { libelle: string; valeur: number | null; effectif: number }
/** D-400 : `perimetre` dit ce que le rapport couvre (date de référence ou période) ; `libelleEffectif` nomme ce que compte la dernière colonne (personnes ou candidatures). */
export interface Rapport { lignes: LigneRapport[]; total: LigneRapport; masques: number; unite: string; libelleMesure: string; libelleDimension: string; perimetre?: string; libelleEffectif?: string; jeu?: string }

/** Mesures dont la valeur est une MOYENNE ou un taux : non affichée pour un groupe de moins de 5 (comptage = déjà agrégé, mais le groupe < 5 est quand même réuni). */
export function agreger<T>(lignes: T[], dim: DimensionDef<T>, mesure: MesureDef<T>, seuil = SEUIL_RAPPORT): Rapport {
  const groupes = new Map<string, T[]>();
  for (const l of lignes) { const k = dim.cle(l); (groupes.get(k) ?? groupes.set(k, []).get(k)!).push(l); }
  const grands: [string, T[]][] = [], petits: T[] = [];
  let nbPetits = 0;
  for (const [k, g] of groupes) { if (g.length >= seuil) grands.push([k, g]); else { petits.push(...g); nbPetits += 1; } }
  // D-393 (RG-PA-RAP-01, validé par Elsa le 10/12) : suppression complémentaire. Si le reste masqué est sous le seuil, le total moins les groupes visibles le rendrait calculable ;
  // on réunit alors le plus petit groupe visible au reste, jusqu'à ce que le reste atteigne le seuil (ou qu'il n'y ait plus rien de visible).
  let regroupe = false;
  while (petits.length > 0 && petits.length < seuil && grands.length > 0) {
    regroupe = true;
    const i = grands.reduce((m, g, j) => (g[1].length < grands[m][1].length ? j : m), 0);
    petits.push(...grands[i][1]);
    grands.splice(i, 1);
  }
  const ordre = dim.ordre;
  grands.sort((a, b) => (ordre ? ordre.indexOf(a[0]) - ordre.indexOf(b[0]) : dim.code === "mois" ? a[0].localeCompare(b[0]) : b[1].length - a[1].length || a[0].localeCompare(b[0], "fr")));
  const sorties: LigneRapport[] = grands.map(([k, g]) => ({ libelle: k, valeur: mesure.calcul(g), effectif: g.length }));
  let masques = 0;
  if (petits.length >= seuil) sorties.push({ libelle: regroupe ? "Autres (regroupés)" : `Autres (moins de ${seuil})`, valeur: mesure.calcul(petits), effectif: petits.length });
  else masques = petits.length;
  const total = { libelle: "Total", valeur: lignes.length >= seuil ? mesure.calcul(lignes) : null, effectif: lignes.length };
  void nbPetits;
  return { lignes: sorties, total, masques, unite: mesure.unite, libelleMesure: mesure.libelle, libelleDimension: dim.libelle };
}

/** CSV (point-virgule, UTF-8 avec BOM) : les libellés viennent de listes fermées, mais toute cellule qui commencerait par une formule est neutralisée. */
export function rapportCsv(r: Rapport): string {
  const cell = (t: string) => { const s = /^[=+\-@\t\r]/.test(t) ? `'${t}` : t; return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const fmt = (v: number | null) => (v === null ? "n.d." : String(v).replace(".", ","));
  // D-400 : le fichier se lit sans l'écran d'origine : titre, périmètre, regroupement et mesure d'abord, puis le tableau
  const entete = r.perimetre ? [
    ["Rapport", `${r.libelleMesure} par ${r.libelleDimension.toLowerCase()}`], ["Périmètre", r.perimetre], ["Unité", r.unite],
    ["Confidentialité", "Les groupes de moins de 5 sont regroupés ou masqués (n.d.)."], [],
  ].map((x) => x.map(cell).join(";")) : [];
  const l = [...entete, [r.libelleDimension, `${r.libelleMesure} (${r.unite})`, r.libelleEffectif ?? "Nombre de personnes"].map(cell).join(";")];
  for (const x of [...r.lignes, r.total]) l.push([cell(x.libelle), fmt(x.valeur), String(x.effectif)].join(";"));
  return `﻿${l.join("\r\n")}\r\n`;
}

/** Références externes saisies (D-331) : indicateurs comparables à un chiffre du marché. */
export const INDICATEURS_REFERENCE = [
  { code: "anciennete_moyenne", libelle: "Ancienneté moyenne", unite: "ans" },
  { code: "salaire_moyen", libelle: "Salaire brut mensuel moyen", unite: "€" },
  { code: "turnover", libelle: "Turnover sur 12 mois", unite: "%" },
  { code: "taux_integration", libelle: "Taux de conversion", unite: "%" },
  { code: "delai_embauche", libelle: "Délai de recrutement", unite: "jours" },
] as const;
export type CodeIndicateur = (typeof INDICATEURS_REFERENCE)[number]["code"];

/** Turnover : départs (fin de contrat) des 12 derniers mois / effectif actif moyen simplifié (actifs aujourd'hui + départs). Null sous 5 personnes. */
export function turnover12Mois(actifs: number, departs12m: number): number | null {
  const base = actifs + departs12m;
  return base < SEUIL_RAPPORT ? null : Math.round((departs12m / base) * 1000) / 10;
}

export interface ComparaisonMarche { code: string; libelle: string; unite: string; nous: number | null; reference: number | null; source: string | null; annee: number | null; ecartPct: number | null }
export function comparer(nous: Record<string, number | null>, refs: { indicateur: string; valeur: number; source: string; annee: number }[]): ComparaisonMarche[] {
  return INDICATEURS_REFERENCE.map((i) => {
    const r = refs.find((x) => x.indicateur === i.code);
    const n = nous[i.code] ?? null;
    return { code: i.code, libelle: i.libelle, unite: i.unite, nous: n, reference: r?.valeur ?? null, source: r?.source ?? null, annee: r?.annee ?? null,
      ecartPct: n !== null && r && r.valeur !== 0 ? Math.round(((n - r.valeur) / r.valeur) * 1000) / 10 : null };
  });
}

/** Contrôle des références saisies par le RH (D-331). */
export function validerReference(brut: Record<string, unknown>): { ok: true; v: { indicateur: string; valeur: number; source: string; annee: number } } | { ok: false; champs: Record<string, string> } {
  const champs: Record<string, string> = {};
  const indicateur = typeof brut.indicateur === "string" ? brut.indicateur : "";
  const valeur = typeof brut.valeur === "string" || typeof brut.valeur === "number" ? Number(String(brut.valeur).replace(",", ".")) : NaN;
  const source = typeof brut.source === "string" ? brut.source.trim() : "";
  const annee = Number(brut.annee);
  if (!INDICATEURS_REFERENCE.some((i) => i.code === indicateur)) champs.indicateur = "Choisis un indicateur de la liste.";
  if (!Number.isFinite(valeur) || valeur < 0 || valeur > 1_000_000) champs.valeur = "Saisis un nombre positif.";
  if (source.length < 3 || source.length > 200) champs.source = "Indique la source du chiffre (3 à 200 caractères), par exemple le nom de l'étude et sa date.";
  else if (/^[=+\-@]/.test(source)) champs.source = "Ce texte ne peut pas commencer par =, +, - ou @. Retire ce caractère.";
  if (!Number.isInteger(annee) || annee < 2000 || annee > 2100) champs.annee = "Indique l'année du chiffre (entre 2000 et 2100).";
  return Object.keys(champs).length ? { ok: false, champs } : { ok: true, v: { indicateur, valeur: Math.round(valeur * 10) / 10, source, annee } };
}

/** D-359 : un rapport enregistré = un nom et trois codes déjà connus (jeu, regroupement, calcul) ; rien d'autre n'est conservé. */
export interface RapportEnregistre {
  id: string; nom: string; jeu: "effectifs" | "recrutement"; dimension: string; mesure: string;
  /** D-486 : rapport sur mesure (champs, champs calculés) et diffusion ; absents pour un rapport simple d'avant la migration 60. */
  mesures?: string[]; calculs?: { libelle: string; operation: "ecart" | "rapport" | "somme"; a: string; b: string }[]; diffusion?: "moi" | "equipe" | "tous"; mien?: boolean;
}
export function validerRapportEnregistre(b: Record<string, unknown>): { ok: true; v: Omit<RapportEnregistre, "id"> } | { ok: false; champs: Record<string, string> } {
  const champs: Record<string, string> = {};
  const nom = typeof b.nom === "string" ? b.nom.trim().replace(/\s+/g, " ") : "";
  if (nom.length < 3 || nom.length > 80) champs.nom = "Donne un nom de 3 à 80 caractères.";
  const jeu = b.jeu === "recrutement" ? "recrutement" : b.jeu === "effectifs" ? "effectifs" : null;
  if (!jeu) champs.jeu = "Jeu de données inconnu.";
  const dims = jeu === "recrutement" ? DIMENSIONS_RECRUTEMENT : DIMENSIONS_EFFECTIFS;
  const mesures = jeu === "recrutement" ? MESURES_RECRUTEMENT : MESURES_EFFECTIFS;
  if (jeu && !dims.some((d) => d.code === b.dimension)) champs.dimension = "Regroupement inconnu.";
  if (jeu && !mesures.some((m) => m.code === b.mesure)) champs.mesure = "Calcul inconnu.";
  return Object.keys(champs).length || !jeu ? { ok: false, champs } : { ok: true, v: { nom, jeu, dimension: String(b.dimension), mesure: String(b.mesure) } };
}

/**
 * D-485 (RG-PA-RAP-09) : rapports PRÊTS À L'EMPLOI, rangés par catégorie comme les tableaux de bord (Talent, Gestion). Un rapport prêt à l'emploi n'est qu'un triplet
 * (jeu, regroupement, calcul) de listes fermées : même moteur, mêmes seuils de confidentialité que le constructeur. Le RH filtre (service, période) puis exporte.
 */
export type CategorieRapport = "talent" | "gestion";
export interface RapportPredefini { code: string; categorie: CategorieRapport; titre: string; question: string; jeu: JeuRapport; dimension: string; mesure: string }
export const RAPPORTS_PREDEFINIS: readonly RapportPredefini[] = [
  { code: "talent-sources", categorie: "talent", titre: "Candidatures par source", question: "D'où viennent les candidatures ?", jeu: "recrutement", dimension: "source", mesure: "candidatures" },
  { code: "talent-integration-source", categorie: "talent", titre: "Taux d'intégration par source", question: "Quelle source recrute vraiment ?", jeu: "recrutement", dimension: "source", mesure: "taux_integration" },
  { code: "talent-etapes", categorie: "talent", titre: "Candidatures par étape", question: "Où en sont les candidats dans le parcours ?", jeu: "recrutement", dimension: "etape", mesure: "candidatures" },
  { code: "talent-mois", categorie: "talent", titre: "Candidatures par mois", question: "Comment évolue le volume de candidatures ?", jeu: "recrutement", dimension: "mois", mesure: "candidatures" },
  { code: "talent-service", categorie: "talent", titre: "Candidatures par service", question: "Quels services attirent le plus ?", jeu: "recrutement", dimension: "service", mesure: "candidatures" },
  { code: "talent-acceptation", categorie: "talent", titre: "Acceptation des offres par service", question: "Nos offres sont-elles acceptées ?", jeu: "recrutement", dimension: "service", mesure: "taux_acceptation" },
  { code: "gestion-effectif-service", categorie: "gestion", titre: "Effectif par service", question: "Combien sommes-nous, et où ?", jeu: "effectifs", dimension: "service", mesure: "effectif" },
  { code: "gestion-effectif-contrat", categorie: "gestion", titre: "Effectif par type de contrat", question: "Quelle part de CDI, CDD, alternance ?", jeu: "effectifs", dimension: "contrat", mesure: "effectif" },
  { code: "gestion-pyramide", categorie: "gestion", titre: "Pyramide des âges", question: "Quel est l'âge de l'entreprise ?", jeu: "effectifs", dimension: "age", mesure: "effectif" },
  { code: "gestion-anciennete", categorie: "gestion", titre: "Ancienneté moyenne par service", question: "Où fidélise-t-on le mieux ?", jeu: "effectifs", dimension: "service", mesure: "anciennete_moyenne" },
  { code: "gestion-salaire", categorie: "gestion", titre: "Salaire moyen par catégorie", question: "Comment se répartit la masse salariale ?", jeu: "effectifs", dimension: "categorie", mesure: "salaire_moyen" },
  { code: "gestion-55", categorie: "gestion", titre: "Part des 55 ans et plus par service", question: "Où anticiper les départs en retraite ?", jeu: "effectifs", dimension: "service", mesure: "part_55_plus" },
];

/**
 * D-487 (RG-PA-RAP-14) : comparaison INTERNE, l'entreprise dans le temps : valeur à la date du jour contre la même date un an plus tôt (effectifs : personnes actives à chaque date ;
 * recrutement : les 12 derniers mois contre les 12 mois précédents). Même seuil de 5 : une valeur reposant sur moins de 5 personnes ou candidatures n'est pas affichée.
 * Le salaire n'est pas comparé : le fichier ne garde que le salaire actuel, pas son historique.
 */
export const INDICATEURS_INTERNES = [
  { code: "effectif", libelle: "Effectif actif", unite: "personnes" },
  { code: "anciennete_moyenne", libelle: "Ancienneté moyenne", unite: "ans" },
  { code: "part_55_plus", libelle: "Part des 55 ans et plus", unite: "%" },
  { code: "turnover", libelle: "Turnover sur 12 mois", unite: "%" },
  { code: "candidatures", libelle: "Candidatures reçues (12 mois)", unite: "candidatures" },
  { code: "taux_integration", libelle: "Taux d'intégration (12 mois)", unite: "%" },
] as const;
export interface ComparaisonInterne { code: string; libelle: string; unite: string; actuel: number | null; precedent: number | null; ecart: number | null; ecartPct: number | null }
export function comparerDansLeTemps(actuel: Record<string, number | null>, precedent: Record<string, number | null>): ComparaisonInterne[] {
  return INDICATEURS_INTERNES.map((i) => {
    const a = actuel[i.code] ?? null, b = precedent[i.code] ?? null;
    return { code: i.code, libelle: i.libelle, unite: i.unite, actuel: a, precedent: b, ecart: a !== null && b !== null ? Math.round((a - b) * 10) / 10 : null, ecartPct: a !== null && b !== null && b !== 0 ? Math.round(((a - b) / b) * 1000) / 10 : null };
  });
}

/**
 * D-487 (RG-PA-RAP-15) : comparaison EXTERNE, pistes de Jules. Jules ne fournit aucun chiffre de marché de lui-même : il indique où le trouver (organisme, étude, lien officiel) et le RH
 * saisit la valeur avec sa source et son année (RG-PA-RAP-04) ; rien de l'entreprise n'est envoyé à un site externe. Seuls des liens https vers des organismes publics reconnus sont admis.
 */
export const HOTES_BENCHMARK = ["insee.fr", "dares.travail-emploi.gouv.fr", "apec.fr", "francetravail.org"] as const;
export interface PisteBenchmark { indicateur: string; organisme: string; titre: string; url: string }
export const PISTES_BENCHMARK: readonly PisteBenchmark[] = [
  { indicateur: "salaire_moyen", organisme: "Insee", titre: "Salaires dans le secteur privé (Insee Première, Insee Résultats)", url: "https://www.insee.fr/fr/statistiques/8376872" },
  { indicateur: "anciennete_moyenne", organisme: "Insee", titre: "Emploi, chômage, revenus du travail : statuts d'emploi (édition 2025)", url: "https://www.insee.fr/fr/statistiques/8376828" },
  { indicateur: "turnover", organisme: "Insee", titre: "Davantage de salariés ont changé d'entreprise en 2022 qu'avant la crise sanitaire", url: "https://www.insee.fr/fr/statistiques/7456939" },
  { indicateur: "turnover", organisme: "Dares", titre: "Mouvements de main-d'œuvre (taux d'entrée et de sortie)", url: "https://dares.travail-emploi.gouv.fr/" },
  { indicateur: "delai_embauche", organisme: "France Travail", titre: "Les entreprises ont tout à gagner à réduire leurs délais de recrutement", url: "https://www.francetravail.org/accueil/actualites/2025/les-entreprises-ont-tout-a-gagner-a-reduire-leurs-delais-de-recrutement-pour-attirer-les-talents-paul-baratte-directeur-marketin.html?type=article" },
  { indicateur: "delai_embauche", organisme: "Apec", titre: "Pratiques de recrutement des cadres", url: "https://www.apec.fr/tendances-emploi-cadre/recrutement-et-pratiques-rh.html" },
  { indicateur: "taux_integration", organisme: "Apec", titre: "Pratiques de recrutement des cadres", url: "https://www.apec.fr/tendances-emploi-cadre/recrutement-et-pratiques-rh.html" },
];
/** Vrai si le lien est en https vers un organisme de la liste (ou un sous-domaine). */
export function lienBenchmarkAdmis(url: string): boolean {
  try { const u = new URL(url); return u.protocol === "https:" && HOTES_BENCHMARK.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`)); } catch { return false; }
}
