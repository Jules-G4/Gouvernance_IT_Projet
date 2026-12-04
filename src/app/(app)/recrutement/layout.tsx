/**
 * D-248 : barre de recherche de candidats en tête de TOUTES les pages du module Recrutement. Elle n'apparaît que pour la personne qui y a droit
 * (RH en vue RH, manager en vue manager, relus en base) ; le contrôle réel reste dans l'action serveur (le masquage n'est jamais la sécurité).
 */
import type { ReactNode } from "react";
import RechercheCandidatsBarre from "@/components/recrutement/RechercheCandidatsBarre";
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
      {afficher && <RechercheCandidatsBarre />}
      {children}
    </>
  );
}
