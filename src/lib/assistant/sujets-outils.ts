/**
 * Outils d'écriture des sujets de Jules (chantier D-099) : droits fréquents, texte « passe d'abord en vue Collaborateur », lien du menu réel.
 * Un sujet est une fiche (type `Fiche`) définie par formulations et non par groupes de radicaux : le moteur de compréhension le retrouve par proximité.
 */
import { TOUS, RH_MANAGER, RH_SEUL, type Intention } from "./intentions";
import type { ContenuFiche, Fiche, LienFiche } from "./fiches";
import type { CodeChemin, ProfilAssistant, VueAssistant } from "./types";

export { RH_MANAGER, RH_SEUL };
export type Sujet = Fiche;

/** Les six couples (profil, vue) : tout le monde, y compris le RH en vue Manager. */
export const T6: Intention["droits"] = [...TOUS, { profil: "RH_ADMIN", vue: "manager" }];
/** Vue Collaborateur seule (tout profil) : candidature interne, remplir son propre entretien. */
export const VUE_C: Intention["droits"] = [{ profil: "RH_ADMIN", vue: "collaborateur" }, { profil: "MANAGER", vue: "collaborateur" }, { profil: "COLLABORATEUR", vue: "collaborateur" }];
export const MANAGER_SEUL: Intention["droits"] = [{ profil: "MANAGER", vue: "manager" }];
export const EVALUATEURS: Intention["droits"] = RH_MANAGER;

/** La personne est en vue Collaborateur (ou n'a que celle-là). */
export const estC = (p: ProfilAssistant | string, v: VueAssistant | string): boolean => p === "COLLABORATEUR" || v === "collaborateur";

/** Consigne de changement de vue quand l'action ne se fait qu'en vue Collaborateur (le sélecteur est en haut de l'écran). */
export const CHANGER_DE_VUE = "Passe en vue Collaborateur avec le sélecteur en haut, puis ";
export function apresVueC(p: ProfilAssistant | string, v: VueAssistant | string, suite: string): string {
  return estC(p, v) ? suite.charAt(0).toUpperCase() + suite.slice(1) : CHANGER_DE_VUE + suite;
}

export const lienMenu = (href: string, libelle: string, menu: string): LienFiche => ({ href, libelle, menu });

interface Definition {
  id: string;
  exemple: string;
  plus: string[];
  droits: Intention["droits"];
  sources: string[];
  sensible?: boolean;
  chemin?: CodeChemin;
  lien?: LienFiche | null | ((p: ProfilAssistant, v: VueAssistant) => LienFiche | null);
  texte: string | ((p: ProfilAssistant, v: VueAssistant) => string);
  /** D-630 : pas à pas (liste numérotée quand le texte parle d'« étapes »). */
  lignes?: string[];
}

let compteur = 100;
/** Fabrique la fiche : code = identifiant du sujet (J-GTA-02…), formulations = exemple + variantes, aucun groupe de radicaux. */
export function definir(d: Definition): Sujet {
  return {
    numero: compteur++, code: d.id, exemple: d.exemple, questions: [d.exemple, ...d.plus], groupes: [],
    droits: d.droits, sensible: d.sensible, chemin: d.chemin, sources: d.sources,
    contenu: (p, v): ContenuFiche => ({
      texte: typeof d.texte === "string" ? d.texte : d.texte(p, v),
      lien: typeof d.lien === "function" ? d.lien(p, v) : d.lien ?? null,
      ...(d.lignes ? { lignes: d.lignes } : {}),
    }),
  };
}
