/**
 * Entrées de navigation selon le rôle relu côté serveur (plan §3.1 C-20/C-21, QJ-04).
 * Seules les rubriques réellement disponibles sont listées : jamais de rubrique grisée.
 * Masquer une entrée ne protège rien : chaque page revérifie le rôle sur le serveur.
 */
import { URL_IMPORTS } from "@/lib/liens";
import { NAVIGATION } from "@/lib/libelles";

export type Role = "RH_ADMIN" | "MANAGER" | "COLLABORATEUR";
export type IconeNav = "maison" | "reglages" | "personne" | "envoi" | "question" | "historique" | "croix" | "calendrier" | "fichier";

export interface EntreeNav {
  href: string;
  libelle: string;
  icone: IconeNav;
  compteur?: number;
  /** Phrase lue par un lecteur d'écran pour le compteur (par défaut : incohérences à traiter). */
  texteCompteur?: (n: number) => string;
  groupe?: string;
}

/** Ce que la barre de navigation sait des absences : calculé sur le serveur, jamais lu dans le navigateur. */
export interface ExtrasNav {
  /** Demandes d'absence à valider (MANAGER, RH_ADMIN) ; null = pas de pastille. */
  aValider: number | null;
  /** RH_ADMIN désigné : rubrique « Délégation (absences) ». */
  delegation: boolean;
}
const AUCUN_EXTRA: ExtrasNav = { aValider: null, delegation: false };

const texteAValider = (n: number) => `${n} ${n > 1 ? "demandes d'absence" : "demande d'absence"} à valider`;

export function entreesLaterales(role: Role, incoherences: number | null, extras: ExtrasNav = AUCUN_EXTRA): EntreeNav[] {
  const e: EntreeNav[] = [{ href: "/", libelle: NAVIGATION.accueil, icone: "maison" }];
  e.push({ href: "/absences", libelle: role === "COLLABORATEUR" ? NAVIGATION.absencesCollaborateur : NAVIGATION.absences, icone: "fichier", ...(extras.aValider !== null ? { compteur: extras.aValider, texteCompteur: texteAValider } : {}) });
  e.push({ href: "/recrutement", libelle: role === "COLLABORATEUR" ? NAVIGATION.offresOuvertes : NAVIGATION.recrutement, icone: "calendrier" }); // module B : une seule entrée (M3, D-080)
  e.push({ href: "/entretiens", libelle: NAVIGATION.entretiens, icone: "historique" }); // module C : une seule entrée, onglets selon le rôle (D-084)
  if (role !== "COLLABORATEUR") e.push({ href: "/collaborateurs", libelle: role === "RH_ADMIN" ? NAVIGATION.collaborateurs : NAVIGATION.equipe, icone: "personne" });
  if (role === "RH_ADMIN") e.push({ href: URL_IMPORTS, libelle: NAVIGATION.imports, icone: "envoi", compteur: incoherences ?? 0 });
  return e; // D-052 : plus d'entrée « Moi » ; le bloc nom + rôle de l'en-tête mène à /moi
}

export function entreesBas(role: Role, incoherences: number | null, extras: ExtrasNav = AUCUN_EXTRA): EntreeNav[] {
  const e: EntreeNav[] = [{ href: "/", libelle: NAVIGATION.accueil, icone: "maison" }];
  e.push({ href: "/absences", libelle: role === "COLLABORATEUR" ? NAVIGATION.conges : NAVIGATION.absencesCourt, icone: "fichier", ...(extras.aValider !== null ? { compteur: extras.aValider, texteCompteur: texteAValider } : {}) });
  e.push({ href: "/recrutement", libelle: role === "COLLABORATEUR" ? NAVIGATION.offresOuvertes : NAVIGATION.recrutement, icone: "calendrier" });
  e.push({ href: "/entretiens", libelle: NAVIGATION.entretiens, icone: "historique" });
  if (role !== "COLLABORATEUR") e.push({ href: "/collaborateurs", libelle: role === "RH_ADMIN" ? NAVIGATION.collaborateurs : NAVIGATION.equipe, icone: "personne" });
  // Palier 1, Q4 (D-090) : 5 entrées au plus ; « Imports » reste dans le menu bureau et s'ouvre depuis la liste des collaborateurs.
  return e;
}

/** Entrée active : la plus longue adresse qui correspond. */
export function estActive(href: string, chemin: string, toutes: string[]): boolean {
  const correspond = (h: string) => (h === "/" ? chemin === "/" : chemin === h || chemin.startsWith(h + "/"));
  if (!correspond(href)) return false;
  return !toutes.some((h) => h !== href && h.length > href.length && correspond(h));
}
