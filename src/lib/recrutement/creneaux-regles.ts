/**
 * D-303 (RG-REC-134, 135, 137) : créneaux de l'auto-planification. Calcul pur.
 * RG-REC-135 : jours ouvrés (ni week-end ni férié) à partir du lendemain, sur 10 jours ouvrés, aux heures HEURES_PROPOSEES (Paris),
 * hors jours d'absence validée d'un interlocuteur et hors chevauchement avec ses entretiens planifiés. 8 créneaux au plus.
 */
import { ajouterJours, estJourOuvre } from "@/lib/absences/calendrier";
import { parisVersUtc } from "./regles";

export const HEURES_PROPOSEES = ["10:00", "14:00", "16:00"] as const;
export const MIN_CRENEAUX = 3;
export const MAX_CRENEAUX = 8;
export const VALIDITE_LIEN_JOURS = 7;

export function creneauxSuggeres(o: { dateRef: string; duree: number; joursAbsence: Set<string>; occupes: { debut: string; fin: string }[]; horizon?: number }): string[] {
  const res: string[] = [];
  let jour = o.dateRef;
  let ouvres = 0;
  while (ouvres < (o.horizon ?? 10) && res.length < MAX_CRENEAUX) {
    jour = ajouterJours(jour, 1);
    if (!estJourOuvre(jour)) continue;
    ouvres++;
    if (o.joursAbsence.has(jour)) continue;
    for (const h of HEURES_PROPOSEES) {
      const debut = parisVersUtc(jour, h);
      if (!debut) continue;
      const fin = new Date(Date.parse(debut) + o.duree * 60000).toISOString();
      if (o.occupes.some((x) => x.debut < fin && x.fin > debut)) continue;
      res.push(debut);
      if (res.length >= MAX_CRENEAUX) break;
    }
  }
  return res;
}

/** Créneaux envoyés par le navigateur : 3 à 8, distincts, dates ISO valides et futures ; null sinon. Toujours retriés. */
export function validerCreneaux(brut: unknown, maintenant: string): string[] | null {
  if (!Array.isArray(brut)) return null;
  const v = brut.filter((x): x is string => typeof x === "string" && !Number.isNaN(Date.parse(x))).map((x) => new Date(x).toISOString());
  const uniques = [...new Set(v)].sort();
  if (uniques.length !== brut.length || uniques.length < MIN_CRENEAUX || uniques.length > MAX_CRENEAUX || uniques.some((x) => x <= maintenant)) return null;
  return uniques;
}

export type EtatLien = "actif" | "expire" | "utilise" | "revoque";
export function etatLien(l: { expire_le: string; utilise_le: string | null; revoque_le: string | null }, maintenant: string): EtatLien {
  if (l.utilise_le) return "utilise";
  if (l.revoque_le) return "revoque";
  return Date.parse(l.expire_le) < Date.parse(maintenant) ? "expire" : "actif";
}
