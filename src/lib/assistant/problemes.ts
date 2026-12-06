/**
 * Jules J1 « Y a-t-il un problème ? » (D-340, cadrage Jules agentique section 0 bis, étape « Détecter »). Fonction pure, sans lecture.
 * Un problème = une ligne de la carte « À faire maintenant » de la personne (déjà calculée par les services, déjà bornée par rôle et vue,
 * sans nom ni donnée sensible) qui signale un blocage : retard (`attention`), demande refusée, anomalie à corriger.
 * Les simples tâches (« 3 demandes à valider ») et les informations ne sont pas des problèmes. Aucune règle de gestion nouvelle.
 */
import { ordonner, type LigneFaire } from "@/lib/accueil-faire-maintenant";

/** Lignes sans repère `attention` qui sont pourtant des blocages : anomalies d'arrêts, paternité non accolée, import à corriger. */
const BLOCAGES = ["arrets-anomalie", "paternite-non-accolee", "import-attente"];
/** Refus : demande d'absence (rappel « refusée ») et demande de recrutement refusée ; leur version « information » n'est pas un problème. */
const REFUS = ["rappel-", "demande-"];

export function estProbleme(l: LigneFaire): boolean {
  if (l.attention) return true;
  if (l.information) return false;
  return BLOCAGES.includes(l.id) || REFUS.some((p) => l.id.startsWith(p));
}

export interface Probleme { texte: string; href: string; libelle: string }

/** Problèmes dans l'ordre de la carte (actions d'abord, puis ordre de la spécification) ; le plafond est posé par le service. */
export const problemesDe = (lignes: readonly LigneFaire[]): Probleme[] =>
  ordonner(lignes.filter(estProbleme)).map((l) => ({ texte: l.texte, href: l.lien.href, libelle: l.lien.libelle }));
