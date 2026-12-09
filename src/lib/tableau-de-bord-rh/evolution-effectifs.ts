/**
 * D-357 (RG-PA-EVO-01 à 05) : évolution des effectifs sur 12 mois et turnover, calcul PUR sur des fiches sans nom.
 * RG-PA-EVO-01 : effectif de fin de mois = personnes actives le dernier jour du mois (ou à la date du jour pour le mois en cours), règle d'actif RG-GTA-26.
 * RG-PA-EVO-02 : entrées du mois = embauches du mois ; sorties du mois = personnes dont la dernière date de contrat tombe dans le mois et
 *   est antérieure à la date du jour (toutes causes : fin de CDD, démission, rupture ; le fichier ne distingue pas la cause : limite connue).
 * RG-PA-EVO-03 : turnover sur 12 mois = sorties des 12 mois / effectif moyen. Effectif moyen = moyenne des 13 points (effectif à la veille de la
 *   période, puis fin de chaque mois). Formule standard RH (taux de rotation = départs / effectif moyen).
 * RG-PA-EVO-04 (RGPD, seuil de 5) : effectif total de moins de 5 personnes = rien n'est affiché ; un nombre d'entrées ou de sorties de 1 à 4
 *   est affiché « moins de 5 » (jamais le chiffre exact) ; le turnover n'est donné que s'il repose sur au moins 5 sorties.
 * RG-PA-EVO-05 : aucune ventilation par service ici (la vigilance par service reste dans RG-PA-RET).
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { estActif, type PersonneTbrh } from "./calculs";

export const SEUIL_EVOLUTION = 5;
export type Compte = { exact: number } | { petit: true };
export interface MoisEvolution { mois: string; fin: string; effectif: number; entrees: Compte; sorties: Compte }
export interface Evolution {
  statut: "ok" | "trop_reduit";
  mois: MoisEvolution[];
  /** Sorties cumulées sur 12 mois (masquées si 1 à 4). */
  sorties12: Compte;
  effectifMoyen: number | null;
  /** Pourcentage arrondi à 0,1 ; null si moins de 5 sorties. */
  turnoverPct: number | null;
}

const masque = (n: number): Compte => (n > 0 && n < SEUIL_EVOLUTION ? { petit: true } : { exact: n });
const moisPrecedent = (m: string): string => { const [a, b] = m.split("-").map(Number); return b === 1 ? `${a - 1}-12` : `${a}-${String(b - 1).padStart(2, "0")}`; };
const dernierJour = (m: string): string => { const [a, b] = m.split("-").map(Number); const n = new Date(Date.UTC(a, b, 0)).getUTCDate(); return `${m}-${String(n).padStart(2, "0")}`; };
const compte = (c: Compte) => ("exact" in c ? c.exact : 0);

export function evolutionEffectifs(personnes: readonly PersonneTbrh[], jour: string): Evolution {
  const moisListe: string[] = [];
  for (let m = jour.slice(0, 7); moisListe.length < 12; m = moisPrecedent(m)) moisListe.unshift(m);
  const bornes = moisListe.map((m) => ({ m, debut: `${m}-01`, fin: m === jour.slice(0, 7) ? jour : dernierJour(m) }));
  const actuel = personnes.filter((p) => estActif(p, jour)).length;
  if (actuel < SEUIL_EVOLUTION) return { statut: "trop_reduit", mois: [], sorties12: { exact: 0 }, effectifMoyen: null, turnoverPct: null };
  let sorties12 = 0;
  const mois: MoisEvolution[] = bornes.map((b) => {
    const entrees = personnes.filter((p) => p.dateEmbauche >= b.debut && p.dateEmbauche <= b.fin).length;
    const sorties = personnes.filter((p) => p.dateFin !== null && p.dateFin >= b.debut && p.dateFin <= b.fin && p.dateFin < jour).length;
    sorties12 += sorties;
    return { mois: b.m, fin: b.fin, effectif: personnes.filter((p) => estActif(p, b.fin)).length, entrees: masque(entrees), sorties: masque(sorties) };
  });
  const veille = ajouterJours(bornes[0].debut, -1);
  const points = [personnes.filter((p) => estActif(p, veille)).length, ...mois.map((x) => x.effectif)];
  const effectifMoyen = Math.round((points.reduce((a, b) => a + b, 0) / points.length) * 10) / 10;
  const turnoverPct = sorties12 >= SEUIL_EVOLUTION && effectifMoyen > 0 ? Math.round((sorties12 / effectifMoyen) * 1000) / 10 : null;
  return { statut: "ok", mois, sorties12: masque(sorties12), effectifMoyen, turnoverPct };
}
export { compte as valeurCompte };
