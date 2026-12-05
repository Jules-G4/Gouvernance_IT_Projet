/**
 * Entrées de navigation selon le rôle relu côté serveur (plan §3.1 C-20/C-21, QJ-04).
 * Seules les rubriques réellement disponibles sont listées : jamais de rubrique grisée.
 * Masquer une entrée ne protège rien : chaque page revérifie le rôle sur le serveur.
 */
import { URL_IMPORTS } from "@/lib/liens";
import { NAVIGATION } from "@/lib/libelles";

export type Role = "RH_ADMIN" | "MANAGER" | "COLLABORATEUR";
export type IconeNav = "maison" | "reglages" | "personne" | "envoi" | "question" | "historique" | "croix" | "calendrier" | "fichier" | "graphique" | "mallette" | "personneAjout";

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

/**
 * D-274 : pour le RH, les 3 spécialités du SIRH viennent en tête (Recrutement · Onboarding · People analytics), puis le socle
 * (Absences, Entretiens, Collaborateurs). Manager et collaborateur gardent leur ordre (leur usage quotidien reste les absences).
 */
export function entreesLaterales(role: Role, incoherences: number | null, extras: ExtrasNav = AUCUN_EXTRA): EntreeNav[] {
  const e: EntreeNav[] = [{ href: "/", libelle: NAVIGATION.accueil, icone: "maison" }];
  const absences: EntreeNav = { href: "/absences", libelle: role === "COLLABORATEUR" ? NAVIGATION.absencesCollaborateur : NAVIGATION.absences, icone: "fichier", ...(extras.aValider !== null ? { compteur: extras.aValider, texteCompteur: texteAValider } : {}) };
  const recrutement: EntreeNav = { href: "/recrutement", libelle: role === "COLLABORATEUR" ? NAVIGATION.offresOuvertes : role === "MANAGER" ? NAVIGATION.mesOffres : NAVIGATION.recrutement, icone: "mallette" }; // module B : une seule entrée (M3, D-080)
  const entretiens: EntreeNav = { href: "/entretiens", libelle: NAVIGATION.entretiens, icone: "historique" }; // module C : une seule entrée, onglets selon le rôle (D-084)
  if (role === "RH_ADMIN") {
    e.push(recrutement);
    e.push({ href: "/recrutement/onboarding", libelle: NAVIGATION.onboarding, icone: "personneAjout" }); // D-250 : l'onboarding sort des onglets ; RH seulement (D-248). Pas dans la barre du bas (5 entrées au plus, D-090).
    e.push({ href: "/people-analytics", libelle: NAVIGATION.peopleAnalytics, icone: "graphique" }); // D-267 : effectifs, statistiques de recrutement et People Insights, RH seulement
    e.push(absences, entretiens);
  } else {
    e.push(absences, recrutement, entretiens);
  }
  // D-099 : plus d'entrée « Imports » dans la barre latérale ; l'import s'ouvre depuis « Collaborateurs » (bouton « Importer »). Le compteur
  // d'incohérences à traiter suit : il est porté par « Collaborateurs » pour le RH.
  if (role !== "COLLABORATEUR") e.push({ href: "/collaborateurs", libelle: role === "RH_ADMIN" ? NAVIGATION.collaborateurs : NAVIGATION.equipe, icone: "personne", ...(role === "RH_ADMIN" ? { compteur: incoherences ?? 0 } : {}) });
  return e; // D-052 : plus d'entrée « Moi » ; le bloc nom + rôle de l'en-tête mène à /moi
}

export function entreesBas(role: Role, incoherences: number | null, extras: ExtrasNav = AUCUN_EXTRA): EntreeNav[] {
  const e: EntreeNav[] = [{ href: "/", libelle: NAVIGATION.accueil, icone: "maison" }];
  const absences: EntreeNav = { href: "/absences", libelle: role === "COLLABORATEUR" ? NAVIGATION.conges : NAVIGATION.absencesCourt, icone: "fichier", ...(extras.aValider !== null ? { compteur: extras.aValider, texteCompteur: texteAValider } : {}) };
  const recrutement: EntreeNav = { href: "/recrutement", libelle: role === "COLLABORATEUR" ? NAVIGATION.offresOuvertes : role === "MANAGER" ? NAVIGATION.mesOffres : NAVIGATION.recrutement, icone: "mallette" };
  if (role === "RH_ADMIN") e.push(recrutement, absences); else e.push(absences, recrutement); // D-274
  e.push({ href: "/entretiens", libelle: NAVIGATION.entretiens, icone: "historique" });
  if (role !== "COLLABORATEUR") e.push({ href: "/collaborateurs", libelle: role === "RH_ADMIN" ? NAVIGATION.collaborateurs : NAVIGATION.equipe, icone: "personne" });
  // Palier 1, Q4 (D-090) : 5 entrées au plus ; l'import s'ouvre depuis la liste des collaborateurs (bouton « Importer », D-099).
  return e;
}

/** Entrée active : la plus longue adresse qui correspond. */
export function estActive(href: string, chemin: string, toutes: string[]): boolean {
  // D-099 : la page /imports s'ouvre depuis « Collaborateurs » : cette entrée reste allumée sur toute la page d'import
  if (href === "/collaborateurs" && (chemin === URL_IMPORTS || chemin.startsWith(URL_IMPORTS + "/"))) return true;
  const correspond = (h: string) => (h === "/" ? chemin === "/" : chemin === h || chemin.startsWith(h + "/"));
  if (!correspond(href)) return false;
  return !toutes.some((h) => h !== href && h.length > href.length && correspond(h));
}
