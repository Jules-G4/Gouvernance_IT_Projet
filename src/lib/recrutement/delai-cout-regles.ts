/**
 * D-303 : délai de recrutement par source (RG-REC-129) et coût par recrutement (RG-REC-130). Calcul pur, sans donnée de personne.
 * RG-REC-129 : moyenne en jours calendaires de la date de candidature à l'intégration, par source ; une source n'est affichée qu'à partir de
 * SEUIL_SOURCE recrues (agrégat non identifiant), les autres sont comptées dans « insuffisantes ».
 * RG-REC-130 : coût par recrutement = somme des coûts saisis ÷ recrues des mêmes offres ; une offre sans coût saisi est exclue et comptée.
 */
import { joursEntreDates } from "./delai-cout-dates";

export const SEUIL_SOURCE = 5; // D-383 : un seul seuil de petit groupe (5) partout dans People analytics (avant : 3)

export type RecrueDelai = { source: string; dateCandidature: string; dateIntegre: string };
export type DelaiSource = { source: string; moyenne: number; recrues: number };

export function delaiParSource(recrues: RecrueDelai[], seuil = SEUIL_SOURCE): { lignes: DelaiSource[]; insuffisantes: number } {
  const parSource = new Map<string, number[]>();
  for (const r of recrues) {
    const j = joursEntreDates(r.dateCandidature, r.dateIntegre);
    if (j === null || j < 0) continue;
    parSource.set(r.source, [...(parSource.get(r.source) ?? []), j]);
  }
  const lignes: DelaiSource[] = [];
  let insuffisantes = 0;
  for (const [source, jours] of parSource) {
    if (jours.length < seuil) { insuffisantes++; continue; }
    lignes.push({ source, recrues: jours.length, moyenne: Math.round(jours.reduce((a, b) => a + b, 0) / jours.length) });
  }
  lignes.sort((a, b) => a.moyenne - b.moyenne || a.source.localeCompare(b.source, "fr"));
  return { lignes, insuffisantes };
}

export type OffreCout = { cout: number | null; recrues: number };

export function coutParRecrutement(offres: OffreCout[]): { moyen: number | null; offresComptees: number; offresSansCout: number } {
  const avecRecrue = offres.filter((o) => o.recrues > 0);
  const comptees = avecRecrue.filter((o) => typeof o.cout === "number" && o.cout >= 0);
  const recrues = comptees.reduce((a, o) => a + o.recrues, 0);
  const total = comptees.reduce((a, o) => a + (o.cout as number), 0);
  return { moyen: recrues === 0 ? null : Math.round(total / recrues), offresComptees: comptees.length, offresSansCout: avecRecrue.length - comptees.length };
}
