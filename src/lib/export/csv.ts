/**
 * Export CSV (D-080) : point-virgule, UTF-8 avec BOM, dates JJ/MM/AAAA, décimales à la virgule.
 * Mêmes colonnes et exclusions que l'Excel (la source est la même). Un texte qui commence par = + - @ tabulation ou retour chariot
 * reçoit une apostrophe ; un nombre (même négatif) reste intact. Pas de feuille « Informations ».
 */
import { ressembleFormule, type Cellule, type ColonneFeuille } from "./xlsx";

const BOM = "﻿";

const jjmmaaaa = (iso: string) => { const [a, m, j] = iso.split("-"); return `${j}/${m}/${a}`; };

function champ(c: Cellule, colonne: ColonneFeuille | null): string {
  if (c === null || c === undefined || c === "") return "";
  let t: string;
  if (typeof c === "number") {
    if (!Number.isFinite(c)) return "";
    t = colonne?.format === "pourcentage" ? `${Math.round(c * 100)}%` : colonne?.format === "decimal" ? c.toFixed(1).replace(".", ",") : String(c).replace(".", ",");
  } else if (typeof c === "object") t = jjmmaaaa(c.date);
  else t = ressembleFormule(c) ? `'${c}` : c;
  return /[;"\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

export function construireCsv(colonnes: ColonneFeuille[], lignes: Cellule[][]): Uint8Array {
  const entete = colonnes.map((c) => champ(c.titre, null)).join(";");
  const corps = lignes.map((l) => l.map((c, i) => champ(c, colonnes[i] ?? null)).join(";"));
  return new TextEncoder().encode(BOM + [entete, ...corps].join("\r\n") + "\r\n");
}
