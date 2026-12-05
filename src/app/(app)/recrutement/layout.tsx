/**
 * D-248 : barre de recherche de candidats en tête des listes du module Recrutement (D-276 : pas sur l'Onboarding, le tableau d'une offre ni les formulaires). Elle n'apparaît que pour la personne qui y a droit
 * (RH en vue RH, manager en vue manager, relus en base) ; le contrôle réel reste dans l'action serveur (le masquage n'est jamais la sécurité).
 */
import type { ReactNode } from "react";
import RechercheCandidatsSelonPage from "@/components/recrutement/RechercheCandidatsSelonPage";
import { contexteRec } from "@/lib/recrutement/contexte";
import { aDroit } from "@/lib/recrutement/filtre-candidatures";

export default async function LayoutRecrutement({ children }: { children: ReactNode }) {
  let afficher = false;
  try {
    const c = await contexteRec();
    afficher = c.etat === "actif" && aDroit(c.ctx);
  } catch {
    afficher = false;
  }
  return (
    <>
      {afficher && <RechercheCandidatsSelonPage />}
      {children}
    </>
  );
}
