/** Phrase de la bulle de Jules du bloc « Aide à la lecture » (M-PIN-50 à 52) : trois phrases fixes, première condition vraie, sans IA. */
import { PIN } from "@/lib/libelles-people-insights";
import type { DonneesAbsenteisme, DonneesAnciennete } from "./services";

export interface IndicateursLus {
  anciennete: { statut: string } | null;
  absenteisme: { statut: string } | null;
  rotation: { statut: string } | null;
}

const ETATS_FINAUX = ["ok", "base_vide", "non_applicable", "limite", "refuse", "session", "erreur"];

/** null tant qu'un indicateur est encore en chargement (la bulle n'est lue qu'une fois, à l'ouverture, quand tout est arrivé). */
export function phraseJulesPin(l: IndicateursLus): string | null {
  const tous = [l.anciennete, l.absenteisme, l.rotation];
  if (tous.some((x) => x === null || !ETATS_FINAUX.includes(x.statut))) return null;
  if (tous.some((x) => x?.statut === "erreur")) return PIN.jules.indisponible;
  const a = l.anciennete as DonneesAnciennete | { statut: string } | null;
  const b = l.absenteisme as DonneesAbsenteisme | { statut: string } | null;
  const tranchesRegroupees = a && a.statut === "ok" && "tranches" in a && a.tranches.statut === "ok" && a.tranches.lignes.some((x) => x.regroupe);
  const servicesRegroupes = b && b.statut === "ok" && "lignes" in b && b.lignes.some((x) => x.regroupe);
  if (tranchesRegroupees || servicesRegroupes) return PIN.jules.petitsGroupes;
  return PIN.jules.contexte;
}
