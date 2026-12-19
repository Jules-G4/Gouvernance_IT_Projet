/**
 * D-650 (RG-PA-BIB-01 à 08) : bibliothèque de rapports de People analytics. Calcul PUR (aucune base, aucun navigateur).
 * Le catalogue ne contient que des TRIPLETS (jeu, regroupement, calcul) de listes fermées déjà validées côté serveur (RG-PA-RAP-01 à 05) et des liens vers les vues Onboarding / Offboarding :
 * aucune donnée nouvelle, aucun accès nouveau. La « lecture » d'un rapport (chiffres clés, « à retenir », vigilance) est écrite par des RÈGLES FERMÉES à partir du rapport déjà confidentialisé
 * (groupes de moins de 5 réunis ou masqués) : aucune IA, aucune formulation libre, rien qui ne soit déjà dans le tableau. Les packs (RG-PA-BIB-07) assemblent plusieurs rapports du catalogue pour la RH.
 */
import type { Feuille } from "@/lib/export/xlsx";
import { RAPPORTS_PREDEFINIS, type JeuRapport, type Rapport, type RapportPredefini } from "./rapports-regles";

export type ThemeBib = "talent" | "gestion" | "absences" | "onboarding" | "offboarding";
/** Les rapports « absences » ont leur propre jeu (RG-PA-BIB-09) : non enregistrables ni utilisables dans le constructeur (aucune migration). */
export type JeuBib = JeuRapport | "absences";
export const THEMES_BIB: readonly { code: ThemeBib; titre: string }[] = [
  { code: "talent", titre: "Talent" }, { code: "gestion", titre: "Gestion" }, { code: "absences", titre: "Absences" }, { code: "onboarding", titre: "Onboarding" }, { code: "offboarding", titre: "Offboarding" },
];

/** Rapport calculé par le moteur (même moteur et mêmes seuils que le constructeur). */
export interface EntreeRapport { genre: "rapport"; code: string; theme: "talent" | "gestion" | "absences"; titre: string; question: string; jeu: JeuBib; dimension: string; mesure: string }
/** Vue chiffrée ouverte dans Talent (Onboarding, Offboarding). */
export interface EntreeVue { genre: "vue"; code: string; theme: "onboarding" | "offboarding"; titre: string; question: string; vue: "onboarding" | "offboarding" }
export type EntreeBib = EntreeRapport | EntreeVue;

const EXTRAS: readonly RapportPredefini[] = [
  { code: "gestion-effectif-categorie", categorie: "gestion", titre: "Effectif par catégorie", question: "Quelle est la répartition entre les catégories ?", jeu: "effectifs", dimension: "categorie", mesure: "effectif" },
  { code: "gestion-effectif-temps", categorie: "gestion", titre: "Effectif par temps de travail", question: "Quelle part de temps partiel ?", jeu: "effectifs", dimension: "temps", mesure: "effectif" },
  { code: "gestion-effectif-anciennete", categorie: "gestion", titre: "Effectif par tranche d'ancienneté", question: "L'équipe est-elle plutôt récente ou installée ?", jeu: "effectifs", dimension: "anciennete", mesure: "effectif" },
  { code: "gestion-anciennete-contrat", categorie: "gestion", titre: "Ancienneté moyenne par type de contrat", question: "Quels contrats durent le plus longtemps ?", jeu: "effectifs", dimension: "contrat", mesure: "anciennete_moyenne" },
  { code: "gestion-salaire-service", categorie: "gestion", titre: "Salaire moyen par service", question: "Où les salaires sont-ils les plus élevés ?", jeu: "effectifs", dimension: "service", mesure: "salaire_moyen" },
  { code: "gestion-salaire-contrat", categorie: "gestion", titre: "Salaire moyen par type de contrat", question: "Les contrats se rémunèrent-ils différemment ?", jeu: "effectifs", dimension: "contrat", mesure: "salaire_moyen" },
  { code: "gestion-55-contrat", categorie: "gestion", titre: "Part des 55 ans et plus par type de contrat", question: "Quels contrats sont les plus concernés par les départs en retraite ?", jeu: "effectifs", dimension: "contrat", mesure: "part_55_plus" },
  { code: "talent-integration-service", categorie: "talent", titre: "Taux d'intégration par service", question: "Quels services recrutent le mieux ?", jeu: "recrutement", dimension: "service", mesure: "taux_integration" },
  { code: "talent-integration-mois", categorie: "talent", titre: "Taux d'intégration par mois", question: "Le recrutement s'améliore-t-il dans le temps ?", jeu: "recrutement", dimension: "mois", mesure: "taux_integration" },
  { code: "talent-acceptation-source", categorie: "talent", titre: "Acceptation des offres par source", question: "Quelles sources donnent des candidats qui acceptent ?", jeu: "recrutement", dimension: "source", mesure: "taux_acceptation" },
];

const VUES: readonly EntreeVue[] = [
  { genre: "vue", code: "onb-avancement", theme: "onboarding", titre: "Avancement des parcours d'intégration", question: "Les nouveaux arrivants avancent-ils dans leur parcours ?", vue: "onboarding" },
  { genre: "vue", code: "onb-suivi", theme: "onboarding", titre: "Suivi à 30, 60 et 90 jours", question: "Le suivi d'intégration est-il tenu, et les recrues sont-elles satisfaites ?", vue: "onboarding" },
  { genre: "vue", code: "onb-arrivees", theme: "onboarding", titre: "Arrivées par service et par contrat", question: "Qui arrive, et où ?", vue: "onboarding" },
  { genre: "vue", code: "off-motifs", theme: "offboarding", titre: "Départs par motif", question: "Pourquoi les personnes partent-elles ?", vue: "offboarding" },
  { genre: "vue", code: "off-qualite", theme: "offboarding", titre: "Qualité des dossiers de départ", question: "Les dossiers sont-ils complets, les documents envoyés ?", vue: "offboarding" },
  { genre: "vue", code: "off-anciennete", theme: "offboarding", titre: "Ancienneté et anticipation des départs", question: "Qui part, après combien de temps, et avec quel préavis ?", vue: "offboarding" },
];

const ABSENCES: readonly EntreeRapport[] = [
  { genre: "rapport", code: "abs-jours-service", theme: "absences", titre: "Jours d'absence par service", question: "Où l'absence pèse-t-elle le plus ?", jeu: "absences", dimension: "service", mesure: "jours" },
  { genre: "rapport", code: "abs-jours-motif", theme: "absences", titre: "Jours d'absence par motif", question: "Congés, RTT, absence médicale : quelle part de chaque ?", jeu: "absences", dimension: "motif", mesure: "jours" },
  { genre: "rapport", code: "abs-jours-mois", theme: "absences", titre: "Jours d'absence par mois", question: "Quand les absences se concentrent-elles ?", jeu: "absences", dimension: "mois", mesure: "jours" },
  { genre: "rapport", code: "abs-par-personne-service", theme: "absences", titre: "Jours par personne concernée, par service", question: "Quels services s'absentent le plus, à effectif égal ?", jeu: "absences", dimension: "service", mesure: "jours_par_personne" },
];
export const CATALOGUE_RAPPORTS: readonly EntreeRapport[] = [...[...RAPPORTS_PREDEFINIS, ...EXTRAS].map((p): EntreeRapport => ({ genre: "rapport", code: p.code, theme: p.categorie, titre: p.titre, question: p.question, jeu: p.jeu, dimension: p.dimension, mesure: p.mesure })), ...ABSENCES];
export const CATALOGUE: readonly EntreeBib[] = [...CATALOGUE_RAPPORTS, ...VUES];
export const entreeParCode = (code: string): EntreeBib | undefined => CATALOGUE.find((e) => e.code === code);
export const entreeRapportParCode = (code: string): EntreeRapport | undefined => CATALOGUE_RAPPORTS.find((e) => e.code === code);
/** Le rapport du catalogue qui correspond à un triplet (pour retrouver son titre depuis l'adresse ou le constructeur). */
export const entreeParTriplet = (jeu: string, dimension: string, mesure: string) => CATALOGUE_RAPPORTS.find((e) => e.jeu === jeu && e.dimension === dimension && e.mesure === mesure);

const sansAccent = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** RG-PA-BIB-02 : recherche sur le titre, la question et le thème, sans tenir compte des accents ni des majuscules ; tous les mots saisis doivent se retrouver. */
export function rechercher(entrees: readonly EntreeBib[], texte: string): EntreeBib[] {
  const mots = sansAccent(texte).split(/\s+/).filter(Boolean);
  if (!mots.length) return [...entrees];
  return entrees.filter((e) => { const foin = sansAccent(`${e.titre} ${e.question} ${THEMES_BIB.find((t) => t.code === e.theme)?.titre ?? ""}`); return mots.every((m) => foin.includes(m)); });
}

/** RG-PA-BIB-06 : « À lire ensuite » = jusqu'à 3 rapports du même jeu qui partagent le regroupement ou le calcul (jamais le rapport lui-même). */
export function rapportsLies(code: string): EntreeRapport[] {
  const e = entreeRapportParCode(code);
  if (!e) return [];
  return CATALOGUE_RAPPORTS.filter((x) => x.code !== code && x.jeu === e.jeu && (x.dimension === e.dimension || x.mesure === e.mesure))
    .sort((a, b) => Number(b.dimension === e.dimension && b.mesure === e.mesure) - Number(a.dimension === e.dimension && a.mesure === e.mesure) || Number(b.theme === e.theme) - Number(a.theme === e.theme)).slice(0, 3);
}

/** Favoris et récents (RG-PA-BIB-03) : codes du catalogue seulement, sans doublon ; un code inconnu est ignoré. */
export function lireCodes(brut: unknown, max = 50): string[] {
  if (!Array.isArray(brut)) return [];
  const vus = new Set<string>();
  for (const x of brut) if (typeof x === "string" && entreeParCode(x)) vus.add(x);
  return [...vus].slice(0, max);
}
export const basculerFavori = (favoris: string[], code: string): string[] => (favoris.includes(code) ? favoris.filter((c) => c !== code) : [...favoris, code]);
export const ajouterRecent = (recents: string[], code: string, max = 4): string[] => [code, ...recents.filter((c) => c !== code)].slice(0, max);

/** D-370 : séparateur français, euros à l'unité, autres valeurs à 1 décimale au plus ; null = « n.d. ». */
export function formaterValeur(v: number | null, unite: string): string {
  if (v === null) return "n.d.";
  const n = v.toLocaleString("fr-FR", { maximumFractionDigits: unite === "€" ? 0 : 1 });
  return unite === "personnes" || unite === "candidatures" || unite === "demandes" ? n : `${n} ${unite}`;
}

export interface Lecture { chiffres: { libelle: string; valeur: string; detail?: string }[]; retenir: string[]; vigilance: string[] }
const estAutres = (l: string) => l.startsWith("Autres");
const estComptage = (u: string) => u === "personnes" || u === "candidatures" || u === "demandes";

/** RG-PA-BIB-04 : chiffres clés, « à retenir » et vigilance d'un rapport déjà confidentialisé. Aucune valeur n'est recalculée à partir de données non montrées. */
export function lireRapport(r: Rapport): Lecture {
  const visibles = r.lignes.filter((l) => l.valeur !== null && !estAutres(l.libelle)) as { libelle: string; valeur: number; effectif: number }[];
  const f = (v: number | null) => formaterValeur(v, r.unite);
  const chiffres: Lecture["chiffres"] = [{ libelle: r.libelleMesure, valeur: f(r.total.valeur), detail: r.total.valeur === null ? "moins de 5 dans le périmètre" : "ensemble du périmètre" }];
  const retenir: string[] = [];
  const vigilance: string[] = [];
  if (visibles.length) {
    const haut = visibles.reduce((m, l) => (l.valeur > m.valeur ? l : m), visibles[0]);
    const bas = visibles.reduce((m, l) => (l.valeur < m.valeur ? l : m), visibles[0]);
    chiffres.push({ libelle: "Le plus élevé", valeur: f(haut.valeur), detail: haut.libelle });
    if (visibles.length >= 2 && bas.libelle !== haut.libelle) chiffres.push({ libelle: "Le plus bas", valeur: f(bas.valeur), detail: bas.libelle });
    if (estComptage(r.unite) && r.total.valeur && r.total.valeur > 0) {
      const part = Math.round((haut.valeur / r.total.valeur) * 100);
      retenir.push(`« ${haut.libelle} » est le premier groupe : ${f(haut.valeur)} sur ${f(r.total.valeur)}, soit ${part} %.`);
      if (visibles.length >= 3) {
        const [a, b] = [...visibles].sort((x, y) => y.valeur - x.valeur);
        if (a.libelle === haut.libelle && b) retenir.push(`Avec « ${b.libelle} », ils réunissent ${Math.round(((a.valeur + b.valeur) / r.total.valeur) * 100)} % du total.`);
      }
    } else if (!estComptage(r.unite) && visibles.length >= 2 && haut.libelle !== bas.libelle) {
      const ecart = Math.round((haut.valeur - bas.valeur) * 10) / 10;
      retenir.push(`« ${haut.libelle} » a la valeur la plus élevée (${f(haut.valeur)}) et « ${bas.libelle} » la plus basse (${f(bas.valeur)}) : écart de ${formaterValeur(ecart, r.unite)}.`);
    }
  } else vigilance.push("Aucun groupe n'a assez de monde pour être montré sur ce périmètre : élargis le filtre (service, période).");
  if (r.lignes.some((l) => estAutres(l.libelle))) vigilance.push("Les groupes de moins de 5 sont réunis dans « Autres » (protection des personnes).");
  if (r.masques > 0) vigilance.push(`${r.masques} personne${r.masques > 1 ? "s" : ""} dans des groupes trop petits ne ${r.masques > 1 ? "sont" : "est"} pas montrée${r.masques > 1 ? "s" : ""}.`);
  if (r.lignes.some((l) => l.valeur === null && !estAutres(l.libelle))) vigilance.push("« n.d. » : le groupe compte moins de 5 personnes ou réponses, la valeur n'est pas calculée.");
  return { chiffres: chiffres.slice(0, 3), retenir, vigilance };
}

/** RG-PA-BIB-07 : packs par destinataire, RH seulement (un rapport pour les managers n'est pas livré : nouvelle visibilité à valider). */
export interface PackDef { code: string; titre: string; destinataire: string; description: string; rapports: string[] }
export const PACKS: readonly PackDef[] = [
  { code: "codir", titre: "Pack direction (CODIR)", destinataire: "Direction", description: "L'essentiel pour un point mensuel : effectifs, ancienneté, recrutement.",
    rapports: ["gestion-effectif-service", "gestion-effectif-contrat", "gestion-anciennete", "talent-etapes", "talent-sources", "talent-integration-source", "talent-acceptation"] },
  { code: "bilan-social", titre: "Bilan social simplifié", destinataire: "Direction, représentants du personnel", description: "Photographie des effectifs : contrats, catégories, âges, ancienneté, rémunération.",
    rapports: ["gestion-effectif-service", "gestion-effectif-contrat", "gestion-effectif-categorie", "gestion-effectif-temps", "gestion-pyramide", "gestion-effectif-anciennete", "gestion-salaire", "gestion-55"] },
  { code: "revue-recrutement", titre: "Revue du recrutement", destinataire: "Équipe RH", description: "D'où viennent les candidats, où ils en sont, ce qui aboutit.",
    rapports: ["talent-sources", "talent-etapes", "talent-mois", "talent-service", "talent-integration-source", "talent-integration-service", "talent-acceptation", "talent-acceptation-source"] },
];
export const packParCode = (code: string) => PACKS.find((p) => p.code === code);

export interface RapportDuPack { entree: EntreeRapport; rapport: Rapport }
const nomFeuille = (t: string, pris: Set<string>) => {
  let nom = t.replace(/[\\/?*[\]:]/g, " ").replace(/\s+/g, " ").trim().slice(0, 31) || "Rapport";
  for (let i = 2; pris.has(nom.toLowerCase()); i++) nom = `${nom.slice(0, 28)} ${i}`;
  pris.add(nom.toLowerCase());
  return nom;
};

/** RG-PA-BIB-08 : classeur d'un pack = une feuille par rapport (données seules, graphique natif) puis « Informations » (titre, périmètre, filtres, confidentialité). */
export function feuillesPack(titre: string, rapports: RapportDuPack[], infos: [string, string][]): Feuille[] {
  const pris = new Set<string>(["informations"]);
  const feuilles: Feuille[] = rapports.map(({ entree, rapport: r }) => {
    const compte = estComptage(r.unite);
    const lignes = [...r.lignes, r.total].map((l) => [l.libelle, l.valeur, l.effectif] as (string | number | null)[]);
    const numeriques = r.lignes.filter((l) => l.valeur !== null).length;
    const secteurs = compte && ["contrat", "temps", "categorie"].includes(entree.dimension) && r.lignes.length <= 6;
    return { nom: nomFeuille(entree.titre, pris), colonnes: [{ titre: r.libelleDimension }, { titre: `${r.libelleMesure} (${r.unite})`, format: compte ? undefined : ("decimal" as const) }, { titre: r.libelleEffectif ?? "Nombre de personnes" }], lignes,
      ...(numeriques >= 2 ? { graphique: { type: secteurs ? ("secteurs" as const) : ("colonnes" as const), titre: entree.titre, categories: 0, valeurs: 1 } } : {}) };
  });
  const informations: [string, string][] = [["Document", titre], ...infos, ["Confidentialité", "Les groupes de moins de 5 sont regroupés ou masqués (n.d.)."]];
  return [...feuilles, { nom: "Informations", colonnes: [{ titre: "Information" }, { titre: "Valeur" }], lignes: informations }];
}
