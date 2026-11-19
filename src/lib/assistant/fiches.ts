/**
 * Fiches de Jules Copilot (D-091) : réponses écrites à l'avance (texte fixe + un lien), choisies par mots-clés.
 * Aucune lecture de donnée personnelle ni de la base, aucune IA, aucun appel externe : une fiche explique et oriente.
 *
 * Reconnaissance (piège n°1 de docs/produit/jules-copilote-20-fiches.md) :
 *  - une fiche se déclenche par un groupe d'AU MOINS 2 radicaux ; le groupe le plus long l'emporte, fiches et intentions de données confondues ;
 *  - à égalité de score, la FICHE gagne sur l'intention de données (« Où créer une offre d'emploi ? » explique, il ne liste pas les offres) ;
 *  - une fiche peut déclarer des radicaux `sauf` : s'ils apparaissent, elle ne se déclenche pas et l'intention de données garde sa priorité
 *    (« Combien de RTT puis-je poser ? » reste une question de solde).
 * Rôle et vue sont contrôlés avant toute réponse ; hors rôle ou hors vue, la réponse est la réponse NEUTRE commune (service.ts).
 * Les liens viennent du menu réel (navigation.ts) et ne sont jamais donnés à une personne dont le menu ne contient pas la rubrique.
 */
import { entreesLaterales, type Role } from "@/components/coquille/navigation";
import { scoreIntention, TOUS, RH_MANAGER, RH_SEUL, estAutorisee, exemplesPour, type Intention } from "./intentions";
import { contientRadical, mots } from "./normalisation";
import type { LienReponse, ProfilAssistant, VueAssistant } from "./types";

/** Lien d'une fiche : `menu` est l'adresse de la rubrique du menu qui contient la page (le lien n'est donné que si le menu la montre). */
export interface LienFiche extends LienReponse { menu: string }

export interface ContenuFiche { texte: string; lignes?: string[]; lien?: LienFiche | null }

export interface Fiche {
  numero: number;
  /** Code écrit dans le journal à la place du texte : « FICHE_09 ». */
  code: string;
  /** Question proposée dans la liste d'aide. */
  exemple: string;
  /** Autres formulations qui doivent retrouver cette fiche (testées). */
  questions: string[];
  /** Groupes de radicaux : au moins 2 par groupe (garde-fou testé). */
  groupes: string[][];
  /** Radicaux qui écartent la fiche (l'intention de données garde alors sa priorité). */
  sauf?: string[];
  droits: Intention["droits"];
  /** Règles (RG-…) et décisions (D-…) dont le texte découle : leur existence dans docs/ est testée. */
  sources: string[];
  /** Texte écrit pour le rôle ET la vue de la personne (le serveur les a relus). */
  contenu(profil: ProfilAssistant, vue: VueAssistant): ContenuFiche;
}

export { TOUS, RH_MANAGER, RH_SEUL };

/** Rôle du menu affiché : la vue plafonne le profil (layout : roleNav). */
export const roleDuMenu = (profil: ProfilAssistant, vue: VueAssistant): Role =>
  profil === "COLLABORATEUR" || vue === "collaborateur" ? "COLLABORATEUR" : vue === "rh" ? "RH_ADMIN" : "MANAGER";

/** Le lien n'est conservé que si la rubrique du menu réel de cette personne le contient. Sinon : aucun lien. */
export function lienAutorise(lien: LienFiche | null | undefined, profil: ProfilAssistant, vue: VueAssistant): LienReponse | null {
  if (!lien) return null;
  const menu = entreesLaterales(roleDuMenu(profil, vue), null);
  return menu.some((e) => e.href === lien.menu) ? { href: lien.href, libelle: lien.libelle } : null;
}

/** Fiche la plus précise (plus grand groupe), hors fiches écartées par un radical `sauf`. À égalité : la première de la liste. */
export function scoreFiche(texte: string, fiches: readonly Fiche[] = FICHES): { f: Fiche; score: number } | null {
  const m = mots(texte);
  let meilleure: { f: Fiche; score: number } | null = null;
  for (const f of fiches) {
    if (f.sauf?.some((r) => contientRadical(m, r))) continue;
    for (const g of f.groupes) {
      if (g.every((r) => contientRadical(m, r)) && (!meilleure || g.length > meilleure.score)) meilleure = { f, score: g.length };
    }
  }
  return meilleure;
}

export type Choix = { type: "fiche"; fiche: Fiche } | { type: "intention"; intention: Intention };

/** Choix entre fiche et intention de données : le plus grand score ; à égalité, la fiche. Aucune lecture de donnée. */
export function choisir(texte: string, fiches: readonly Fiche[] = FICHES): Choix | null {
  const f = scoreFiche(texte, fiches);
  const d = scoreIntention(texte);
  if (f && (!d || f.score >= d.score)) return { type: "fiche", fiche: f.f };
  if (d) return { type: "intention", intention: d.i };
  return null;
}

/** Ce que Jules sait faire pour cette personne : questions de données, puis fiches (rôle et vue). */
export const exemplesAide = (profil: ProfilAssistant, vue: VueAssistant, fiches: readonly Fiche[] = FICHES): string[] => [
  ...exemplesPour(profil, vue),
  ...fiches.filter((f) => estAutorisee(f, profil, vue)).map((f) => f.exemple),
];

// ---------------------------------------------------------------------------
// Les fiches du lot D-091 (ajoutées étape par étape)
// ---------------------------------------------------------------------------
export const FICHES: Fiche[] = [];
