/**
 * Bulle de Jules du tableau de bord RH (M-TBRH-80 à 84) : UNE phrase, choisie par règle fixe (première condition vraie), sans IA et sans
 * donnée sensible. Elle ne cite jamais un nom, un type d'absence ni une personne identifiable, et aucun chiffre d'action de « Mes tâches ».
 * Les entrées sont les valeurs déjà affichées dans les cartes (null = carte absente ou indisponible : la condition est fausse).
 */
import { TBRH } from "@/lib/libelles-tableau-rh";
import type { DonneesCarte, DonneesEffectifs, DonneesEntretiens, DonneesOnboarding, DonneesRecrutement, DonneesRepartition } from "./services";

export interface CartesLues {
  effectifs: DonneesCarte | { statut: string } | null;
  repartition: DonneesCarte | { statut: string } | null;
  recrutement: DonneesCarte | { statut: string } | null;
  entretiens: DonneesCarte | { statut: string } | null;
  onboarding: DonneesCarte | { statut: string } | null;
}

const ok = <T,>(d: unknown): T | null => (d && typeof d === "object" && (d as { statut?: string }).statut === "ok" ? (d as T) : null);

export function phraseJulesTableauRh(c: CartesLues): string | null {
  const entretiens = ok<Extract<DonneesEntretiens, { statut: "ok" }>>(c.entretiens);
  if (entretiens && entretiens.enRetard > 0) return TBRH.jules.entretiensEnRetard;
  const rep = ok<DonneesRepartition>(c.repartition);
  const regroupe = rep && [rep.services, rep.contrats].some((d) => d.statut === "ok" && d.lignes.some((l) => l.regroupe));
  if (regroupe) return TBRH.jules.petitsGroupes;
  const onb = ok<Extract<DonneesOnboarding, { statut: "ok" }>>(c.onboarding);
  if (onb && onb.enCours > 0) return TBRH.jules.arrivees;
  const rec = ok<DonneesRecrutement>(c.recrutement);
  if (rec && rec.offresOuvertes > 0) return TBRH.jules.offres;
  const eff = ok<DonneesEffectifs>(c.effectifs);
  return eff ? TBRH.jules.calme(eff.actifs) : null;
}
