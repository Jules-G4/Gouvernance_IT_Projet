/**
 * D-319 (RG-PA-RET-01 à 03) : vigilance de rétention, AGRÉGÉE par service et expliquée. Calcul PUR sur des fiches sans nom.
 * Ce n'est pas une prédiction ni un score individuel : on compte, par service d'au moins 5 personnes actives, la part de personnes
 * dans deux situations connues pour fragiliser la rétention (arrivée de moins de 12 mois, contrat qui se termine dans les 90 jours).
 * Jamais nominatif : aucune personne n'est désignée, un service de moins de 5 personnes n'est pas affiché (RG-TBRH seuil de 5).
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { estActif, type PersonneTbrh } from "./calculs";

export const SEUIL_RETENTION = 5;
export const SEUIL_VIGILANCE_PCT = 30;
export interface LigneRetention { service: string; effectif: number; recents: number; finProche: number; partPct: number; niveau: "attention" | "ras"; explication: string }

const pct = (n: number, d: number) => Math.round((n / d) * 1000) / 10;

export function vigilanceRetention(personnes: readonly PersonneTbrh[], jour: string): { lignes: LigneRetention[]; masques: number } {
  const il_y_a_un_an = ajouterJours(jour, -365);
  const dans90 = ajouterJours(jour, 90);
  const par = new Map<string, PersonneTbrh[]>();
  for (const p of personnes.filter((x) => estActif(x, jour))) par.set(p.codeService, [...(par.get(p.codeService) ?? []), p]);
  const lignes: LigneRetention[] = [];
  let masques = 0;
  for (const [service, l] of par) {
    if (l.length < SEUIL_RETENTION) { masques++; continue; }
    const recents = l.filter((p) => p.dateEmbauche > il_y_a_un_an).length;
    const finProche = l.filter((p) => p.dateFin !== null && p.dateFin <= dans90).length;
    // une personne peut cumuler les deux situations : la part compte les personnes concernées, pas les situations
    const concernees = l.filter((p) => p.dateEmbauche > il_y_a_un_an || (p.dateFin !== null && p.dateFin <= dans90)).length;
    const partPct = pct(concernees, l.length);
    const niveau = partPct >= SEUIL_VIGILANCE_PCT ? "attention" : "ras";
    lignes.push({
      service, effectif: l.length, recents, finProche, partPct, niveau,
      explication: niveau === "attention"
        ? `${partPct} % de l'effectif est concerné (seuil ${SEUIL_VIGILANCE_PCT} %) : ${recents} arrivée${recents > 1 ? "s" : ""} de moins de 12 mois, ${finProche} contrat${finProche > 1 ? "s" : ""} qui se termine${finProche > 1 ? "nt" : ""} dans 90 jours.`
        : `${partPct} % de l'effectif est concerné, sous le seuil de ${SEUIL_VIGILANCE_PCT} %.`,
    });
  }
  lignes.sort((a, b) => b.partPct - a.partPct || a.service.localeCompare(b.service, "fr"));
  return { lignes, masques };
}
