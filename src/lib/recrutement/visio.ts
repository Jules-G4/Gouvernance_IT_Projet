/**
 * D-178 : lien de visio d'un entretien. Affichage du seul nom de domaine (jamais le lien entier dans une infobulle) ; ouverture en nouvel onglet, sans référent.
 */
import { lienCvValide } from "./regles";

export function lienVisioAffichage(lien: string | null | undefined): string | null {
  if (!lien || !lienCvValide(lien)) return null;
  return new URL(lien).hostname;
}
