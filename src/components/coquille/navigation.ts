/**
 * Entrées de navigation selon le rôle relu côté serveur (plan §3.1 C-20/C-21, QJ-04).
 * Seules les rubriques réellement disponibles sont listées : jamais de rubrique grisée.
 * Masquer une entrée ne protège rien : chaque page revérifie le rôle sur le serveur.
 */
import { NAVIGATION } from "@/lib/libelles";

export type Role = "RH_ADMIN" | "MANAGER" | "COLLABORATEUR";
export type IconeNav = "maison" | "reglages" | "personne" | "envoi" | "question" | "historique" | "croix";

export interface EntreeNav {
  href: string;
  libelle: string;
  icone: IconeNav;
  compteur?: number;
  groupe?: string;
}

export function entreesLaterales(role: Role, incoherences: number | null): EntreeNav[] {
  const e: EntreeNav[] = [{ href: "/", libelle: NAVIGATION.accueil, icone: "maison" }];
  if (role === "RH_ADMIN") {
    e.push(
      { href: "/administration/import", libelle: NAVIGATION.import, icone: "envoi", groupe: NAVIGATION.administration },
      { href: "/administration/incoherences", libelle: NAVIGATION.incoherences, icone: "question", compteur: incoherences ?? 0, groupe: NAVIGATION.administration },
      { href: "/administration/import/historique", libelle: NAVIGATION.historiqueImports, icone: "historique", groupe: NAVIGATION.administration },
      { href: "/administration/incoherences/historique", libelle: NAVIGATION.historiqueRejets, icone: "croix", groupe: NAVIGATION.administration },
    );
  }
  e.push({ href: "/moi", libelle: NAVIGATION.moi, icone: "personne" });
  return e;
}

export function entreesBas(role: Role, incoherences: number | null): EntreeNav[] {
  const e: EntreeNav[] = [{ href: "/", libelle: NAVIGATION.accueil, icone: "maison" }];
  if (role === "RH_ADMIN") e.push({ href: "/administration", libelle: NAVIGATION.adminCourt, icone: "reglages", compteur: incoherences ?? 0 });
  e.push({ href: "/moi", libelle: NAVIGATION.moi, icone: "personne" });
  return e;
}

/** Entrée active : la plus longue adresse qui correspond. */
export function estActive(href: string, chemin: string, toutes: string[]): boolean {
  const correspond = (h: string) => (h === "/" ? chemin === "/" : chemin === h || chemin.startsWith(h + "/"));
  if (!correspond(href)) return false;
  return !toutes.some((h) => h !== href && h.length > href.length && correspond(h));
}
