/**
 * D-482 (demande d'Elsa PAYAN, 15/12) : « le RH doit pouvoir voir qui est dans son périmètre ». Calcul pur du résumé affiché au-dessus de la liste :
 * personnes actives par service, rangées par ordre alphabétique. Les lignes reçues sont DÉJÀ limitées au périmètre par le serveur (RG-GTA-44) : rien ici n'ajoute de droit.
 */
import { trierAlphabetique } from "@/lib/tri-alphabetique";

export interface ResumePerimetre { actifs: number; inactifs: number; services: { service: string; actifs: number }[] }

export function resumerPerimetre(lignes: readonly { service: string; actif: boolean }[]): ResumePerimetre {
  const parService = new Map<string, number>();
  let actifs = 0; let inactifs = 0;
  for (const l of lignes) {
    if (!l.actif) { inactifs++; continue; }
    actifs++;
    parService.set(l.service, (parService.get(l.service) ?? 0) + 1);
  }
  return { actifs, inactifs, services: trierAlphabetique([...parService].map(([service, n]) => ({ service, actifs: n })), (x) => x.service) };
}
