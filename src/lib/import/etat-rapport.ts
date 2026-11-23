/**
 * État de chaque avertissement d'un rapport, CALCULÉ À LA CONSULTATION à partir des traces (RG-GTA-92 : le rapport n'est jamais réécrit).
 * Fonction pure, testée.
 */
import { COR } from "@/lib/libelles";
import { avertissementToujoursVrai, CORRIGEABLES, estCorrigeable, type EtatAvertissement } from "./corrections";
import type { Collaborateur } from "./types";

export interface AvertissementEntree { id: number; code: string; niveau: string; idCollaborateur: number | null }
export interface TraceEntree { anomalieId: number; type: "corrige" | "verifie"; auteurId: number; creeLe: string }
export interface Suite {
  etat: EtatAvertissement;
  /** Ligne de trace : « Corrigé le … par 1091 ». `creeLe` porte l'horodatage brut de la base (timestamptz) ; ce module ne le formate pas. La page du rapport tronque la valeur à AAAA-MM-JJ (slice(0, 10)) avant affichage, soit en date UTC. */
  trace?: { type: "corrige" | "verifie"; auteurId: number; creeLe: string };
  /** Raison pour laquelle aucune action n'est proposée (texte déjà rédigé). */
  bloque?: string;
  agir: boolean;
  confirmable: boolean;
}

export function suiteAvertissement(
  a: AvertissementEntree,
  traces: readonly TraceEntree[],
  contexte: { fiches: ReadonlyMap<number, Collaborateur>; moiId: number; rapportOuvert: boolean; autreRhActif: boolean },
): Suite | null {
  if (a.niveau !== "avertissement") return null;
  if (!estCorrigeable(a.code)) return { etat: "information", agir: false, confirmable: false };
  const mes = traces.filter((t) => t.anomalieId === a.id);
  const corrige = mes.find((t) => t.type === "corrige");
  const verifie = mes.find((t) => t.type === "verifie");
  const confirmable = CORRIGEABLES[a.code].confirmable;
  if (corrige) return { etat: "corrige", trace: corrige, agir: false, confirmable };
  const fiche = a.idCollaborateur === null ? undefined : contexte.fiches.get(a.idCollaborateur);
  const base = { confirmable };
  if (!fiche) return { etat: "a_corriger", bloque: COR.pasDeFiche, agir: false, ...base };
  if (!contexte.rapportOuvert) return { etat: verifie ? "verifie" : "a_corriger", trace: verifie, bloque: COR.tropAncien, agir: false, ...base };
  if (a.idCollaborateur === contexte.moiId) {
    return { etat: verifie ? "verifie" : "a_corriger", trace: verifie, bloque: contexte.autreRhActif ? COR.propreFiche : `${COR.seulRh} ${COR.seulRhSuite}`, agir: false, ...base };
  }
  if (verifie) return { etat: "verifie", trace: verifie, agir: true, ...base }; // une vérification peut ensuite être corrigée
  if (!avertissementToujoursVrai(a.code, fiche)) return { etat: "a_corriger", bloque: COR.perime, agir: false, ...base };
  return { etat: "a_corriger", agir: true, ...base };
}

export function resumeRapport(suites: readonly (Suite | null)[]) {
  const n = { a_corriger: 0, corrige: 0, verifie: 0, information: 0 };
  for (const s of suites) if (s) n[s.etat]++;
  return n;
}
