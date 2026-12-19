/**
 * Layout du module Recrutement. D-301 : la barre de recherche de candidats (D-248, D-276) n'est plus rendue ici, au-dessus des onglets,
 * mais par les onglets eux-mêmes (OngletsRecrutement, prop `recherche` décidée par la page serveur), sur la même ligne.
 */
import type { ReactNode } from "react";

export default function LayoutRecrutement({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

// D-662 : l'analyse du CV par IA (tâche de fond après la réponse, ou relance manuelle) peut durer jusqu'à une minute.
export const maxDuration = 60;
