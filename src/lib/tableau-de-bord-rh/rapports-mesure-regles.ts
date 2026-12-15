/**
 * D-486 (RG-PA-RAP-10 à 13) : rapports sur mesure de People analytics. Calcul PUR. Le RH choisit un jeu, un regroupement, de 1 à 4 CHAMPS (mesures existantes) et jusqu'à 2 CHAMPS CALCULÉS
 * (opération fermée entre deux champs : écart, rapport en %, somme), puis la diffusion (moi, mon équipe, tout le service RH). Aucune formule libre : rien n'est évalué à partir d'un texte.
 * Confidentialité : le regroupement ne dépend que des effectifs (RG-PA-RAP-01 : groupes < 5 réunis ou masqués), il est donc identique pour tous les champs ; un champ calculé reprend des valeurs
 * déjà confidentialisées et vaut « n.d. » dès que l'une manque ou que le diviseur est nul.
 */
import { agreger, DIMENSIONS_EFFECTIFS, DIMENSIONS_RECRUTEMENT, MESURES_EFFECTIFS, MESURES_RECRUTEMENT, type JeuRapport, type Rapport } from "./rapports-regles";

export const MAX_CHAMPS = 4;
export const MAX_CALCULS = 2;
export type Diffusion = "moi" | "equipe" | "tous";
export const DIFFUSIONS: { code: Diffusion; libelle: string; aide: string }[] = [
  { code: "moi", libelle: "Moi seul·e", aide: "Toi seul·e vois ce rapport." },
  { code: "equipe", libelle: "Mon équipe", aide: "Les personnes qui ont le même responsable que toi." },
  { code: "tous", libelle: "Tout le service RH", aide: "Toutes les personnes qui ont accès à People analytics." },
];
export type OperationCalcul = "ecart" | "rapport" | "somme";
export const OPERATIONS: { code: OperationCalcul; libelle: string; unite: (u: string) => string }[] = [
  { code: "ecart", libelle: "Écart (A − B)", unite: (u) => u },
  { code: "rapport", libelle: "Rapport (A ÷ B, en %)", unite: () => "%" },
  { code: "somme", libelle: "Somme (A + B)", unite: (u) => u },
];
export interface ChampCalcule { libelle: string; operation: OperationCalcul; a: string; b: string }
export interface DefinitionSurMesure { nom: string; jeu: JeuRapport; dimension: string; mesures: string[]; calculs: ChampCalcule[]; diffusion: Diffusion }

export interface ColonneMesure { code: string; libelle: string; unite: string; calcule: boolean }
export interface LigneMesure { libelle: string; valeurs: (number | null)[]; effectif: number }
export interface RapportMesure { colonnes: ColonneMesure[]; lignes: LigneMesure[]; total: LigneMesure; masques: number; libelleDimension: string; libelleEffectif?: string; perimetre?: string; jeu?: string }

const jeuDe = (jeu: JeuRapport) => (jeu === "recrutement" ? { dims: DIMENSIONS_RECRUTEMENT, mesures: MESURES_RECRUTEMENT } : { dims: DIMENSIONS_EFFECTIFS, mesures: MESURES_EFFECTIFS });
const arrondi = (v: number) => Math.round(v * 10) / 10;

/** Valeur d'un champ calculé ; « n.d. » (null) si une valeur manque ou si le diviseur est nul. */
export function calculer(op: OperationCalcul, a: number | null, b: number | null): number | null {
  if (a === null || b === null) return null;
  if (op === "ecart") return arrondi(a - b);
  if (op === "somme") return arrondi(a + b);
  return b === 0 ? null : arrondi((a / b) * 100);
}

/** Contrôle d'une définition reçue du navigateur : tout est relu dans les listes fermées. */
export function validerSurMesure(b: Record<string, unknown>): { ok: true; v: DefinitionSurMesure } | { ok: false; champs: Record<string, string> } {
  const champs: Record<string, string> = {};
  const nom = typeof b.nom === "string" ? b.nom.trim().replace(/\s+/g, " ") : "";
  if (nom.length < 3 || nom.length > 80) champs.nom = "Donne un nom de 3 à 80 caractères.";
  const jeu: JeuRapport | null = b.jeu === "recrutement" ? "recrutement" : b.jeu === "effectifs" ? "effectifs" : null;
  if (!jeu) champs.jeu = "Jeu de données inconnu.";
  const def = jeu ? jeuDe(jeu) : null;
  const dimension = typeof b.dimension === "string" ? b.dimension : "";
  if (def && !def.dims.some((d) => d.code === dimension)) champs.dimension = "Regroupement inconnu.";
  const mesures = Array.isArray(b.mesures) ? [...new Set(b.mesures.filter((m): m is string => typeof m === "string"))] : [];
  if (def && (mesures.length < 1 || mesures.length > MAX_CHAMPS || !mesures.every((m) => def.mesures.some((x) => x.code === m)))) champs.mesures = `Choisis de 1 à ${MAX_CHAMPS} champs de la liste.`;
  const calculs: ChampCalcule[] = [];
  const bruts = Array.isArray(b.calculs) ? b.calculs : [];
  if (bruts.length > MAX_CALCULS) champs.calculs = `Au plus ${MAX_CALCULS} champs calculés.`;
  else for (const c of bruts) {
    const o = c && typeof c === "object" ? (c as Record<string, unknown>) : {};
    const libelle = typeof o.libelle === "string" ? o.libelle.trim().replace(/\s+/g, " ") : "";
    const operation = OPERATIONS.find((x) => x.code === o.operation)?.code;
    if (libelle.length < 2 || libelle.length > 40 || /^[=+\-@]/.test(libelle)) { champs.calculs = "Donne à chaque champ calculé un nom de 2 à 40 caractères, sans =, +, - ni @ au début."; break; }
    if (!operation || typeof o.a !== "string" || typeof o.b !== "string" || !mesures.includes(o.a) || !mesures.includes(o.b) || o.a === o.b) { champs.calculs = "Un champ calculé combine deux champs différents déjà choisis."; break; }
    calculs.push({ libelle, operation, a: o.a, b: o.b });
  }
  const diffusion = DIFFUSIONS.find((d) => d.code === b.diffusion)?.code;
  if (!diffusion) champs.diffusion = "Choisis qui peut voir ce rapport.";
  return Object.keys(champs).length || !jeu || !diffusion ? { ok: false, champs } : { ok: true, v: { nom, jeu, dimension, mesures, calculs, diffusion } };
}

/** Assemble les rapports confidentialisés (un par champ, mêmes lignes) et ajoute les champs calculés. */
export function composerSurMesure<T>(lignes: T[], jeu: JeuRapport, def: Pick<DefinitionSurMesure, "dimension" | "mesures" | "calculs">): RapportMesure {
  const j = jeuDe(jeu);
  const dim = (j.dims as { code: string }[]).find((d) => d.code === def.dimension) as never as Parameters<typeof agreger<T>>[1];
  const parMesure = def.mesures.map((code) => {
    const m = (j.mesures as { code: string }[]).find((x) => x.code === code) as never as Parameters<typeof agreger<T>>[2];
    return agreger(lignes, dim, m) as Rapport;
  });
  const base = parMesure[0];
  const colonnes: ColonneMesure[] = parMesure.map((r, i) => ({ code: def.mesures[i], libelle: r.libelleMesure, unite: r.unite, calcule: false }));
  const idx = (code: string) => def.mesures.indexOf(code);
  for (const c of def.calculs) {
    const op = OPERATIONS.find((x) => x.code === c.operation)!;
    colonnes.push({ code: `calc-${colonnes.length}`, libelle: c.libelle, unite: op.unite(colonnes[idx(c.a)].unite), calcule: true });
  }
  const ligne = (i: number | "total"): LigneMesure => {
    const src = parMesure.map((r) => (i === "total" ? r.total : r.lignes[i]));
    const valeurs = src.map((x) => x.valeur);
    for (const c of def.calculs) valeurs.push(calculer(c.operation, valeurs[idx(c.a)], valeurs[idx(c.b)]));
    return { libelle: src[0].libelle, valeurs, effectif: src[0].effectif };
  };
  return { colonnes, lignes: base.lignes.map((_, i) => ligne(i)), total: ligne("total"), masques: base.masques, libelleDimension: base.libelleDimension };
}

/** CSV du rapport sur mesure (point-virgule, BOM, cellules neutralisées comme RG-PA-RAP-02). */
export function csvSurMesure(r: RapportMesure, titre: string): string {
  const cell = (t: string) => { const s = /^[=+\-@\t\r]/.test(t) ? `'${t}` : t; return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const fmt = (v: number | null) => (v === null ? "n.d." : String(v).replace(".", ","));
  const entete = [["Rapport", titre], ...(r.perimetre ? [["Périmètre", r.perimetre]] : []), ["Confidentialité", "Les groupes de moins de 5 sont regroupés ou masqués (n.d.)."], []].map((x) => x.map(cell).join(";"));
  const l = [...entete, [r.libelleDimension, ...r.colonnes.map((c) => `${c.libelle} (${c.unite})`), r.libelleEffectif ?? "Nombre de personnes"].map(cell).join(";")];
  for (const x of [...r.lignes, r.total]) l.push([cell(x.libelle), ...x.valeurs.map(fmt), String(x.effectif)].join(";"));
  return `﻿${l.join("\r\n")}\r\n`;
}
