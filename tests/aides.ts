/**
 * Aides de test : lecture des fichiers de référence (jamais modifiés) et fabrication
 * de copies piégées EN MÉMOIRE uniquement.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { analyserImport } from "@/lib/import/moteur";
import type { Collaborateur, ContexteImport, ResultatImport } from "@/lib/import/types";

const DOSSIER = path.resolve(__dirname, "..", "docs", "donnees");

export const octetsConforme = () => new Uint8Array(readFileSync(path.join(DOSSIER, "collaborateurs.csv")));
export const octetsOriginal = () => new Uint8Array(readFileSync(path.join(DOSSIER, "collaborateurs_original_cp1252.csv")));
export const texteConforme = () => readFileSync(path.join(DOSSIER, "collaborateurs.csv"), "utf-8");

export const DATE_REF = "2026-11-30";

export function contexte(partiel: Partial<ContexteImport> = {}): ContexteImport {
  return { dateReference: DATE_REF, auteurId: null, existants: new Map(), enAttente: new Set(), ...partiel };
}

export const octets = (texte: string) => new TextEncoder().encode(texte);

export function importer(texte: string, ctx: Partial<ContexteImport> = {}): ResultatImport {
  return analyserImport(octets(texte), contexte(ctx));
}

/** Découpe naïve du fichier conforme (aucune valeur entre guillemets dans ce fichier). */
function tableau(texte: string): string[][] {
  return texte
    .split(/\r?\n/)
    .filter((l) => l !== "")
    .map((l) => l.split(","));
}

/** Copie du fichier conforme où certaines cellules sont remplacées : { 1004: { nom: "=1+1" } }. */
export function copieModifiee(modifs: Record<number, Record<string, string>>, base = texteConforme()): string {
  const t = tableau(base);
  const entete = t[0];
  for (const ligne of t.slice(1)) {
    const m = modifs[Number(ligne[0])];
    if (!m) continue;
    for (const [col, val] of Object.entries(m)) {
      const i = entete.indexOf(col);
      if (i < 0) throw new Error("colonne inconnue " + col);
      ligne[i] = val;
    }
  }
  return t.map((l) => l.join(",")).join("\n") + "\n";
}

/** Copie sans une colonne. */
export function copieSansColonne(col: string): string {
  const t = tableau(texteConforme());
  const i = t[0].indexOf(col);
  return t.map((l) => l.filter((_, j) => j !== i).join(",")).join("\n") + "\n";
}

/** Base « en mémoire » après un import : fiches créées ou mises à jour. */
export function baseApres(r: ResultatImport, avant: Map<number, Collaborateur> = new Map()): Map<number, Collaborateur> {
  const base = new Map(avant);
  for (const c of r.creations) {
    const { ligne: _l, ...fiche } = c;
    base.set(c.id_collaborateur, fiche);
  }
  for (const m of r.misesAJour) base.set(m.apres.id_collaborateur, m.apres);
  return base;
}

export const parCode = (r: ResultatImport, code: string) => r.anomalies.filter((a) => a.code === code);
