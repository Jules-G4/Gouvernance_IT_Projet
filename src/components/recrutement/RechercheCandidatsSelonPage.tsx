"use client";
/**
 * D-276 : la barre de recherche de candidats (D-248) n'apparaît que sur les listes du module où elle sert (Offres, Demandes, Vivier, Calendrier).
 * Retirée de l'Onboarding (autre sujet), du tableau d'une offre (il a sa propre recherche : deux barres empilées prêtaient à confusion)
 * et des formulaires. Le droit d'afficher est toujours décidé par le serveur (layout) ; ici, seulement l'emplacement.
 */
import { usePathname } from "next/navigation";
import RechercheCandidatsBarre from "./RechercheCandidatsBarre";

/** Pages où la recherche transversale est utile (règle pure, testée). */
export function rechercheUtileSur(chemin: string): boolean {
  if (chemin.startsWith("/recrutement/onboarding")) return false;
  if (chemin.startsWith("/recrutement/offres/")) return false; // tableau d'une offre, nouvelle offre, modification, refus
  if (chemin.startsWith("/recrutement/mes-candidatures") || chemin.startsWith("/recrutement/modeles-grille")) return false;
  return chemin === "/recrutement" || chemin.startsWith("/recrutement/");
}

export default function RechercheCandidatsSelonPage() {
  const chemin = usePathname() ?? "";
  return rechercheUtileSur(chemin) ? <RechercheCandidatsBarre /> : null;
}
