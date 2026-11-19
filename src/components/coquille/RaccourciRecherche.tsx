"use client";
/**
 * Raccourci global « / » ou Ctrl+K (Cmd+K sur Mac) depuis une page autre que l'accueil : renvoie à l'accueil,
 * curseur dans la recherche (Palier 1, Q3). Sur l'accueil, c'est la barre de recherche elle-même qui réagit.
 * Inactif dans un champ de saisie, une zone de texte ou un champ modifiable ; n'est pas monté pour la vue Collaborateur.
 */
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { cibleDepuisEvenement, estRaccourciRecherche, marquerFocusRecherche } from "@/lib/raccourci-recherche";

export default function RaccourciRecherche() {
  const chemin = usePathname() ?? "/";
  const routeur = useRouter();
  useEffect(() => {
    if (chemin === "/") return;
    const quandTouche = (e: KeyboardEvent) => {
      if (!estRaccourciRecherche(e, cibleDepuisEvenement(e.target))) return;
      e.preventDefault();
      marquerFocusRecherche();
      routeur.push("/");
    };
    window.addEventListener("keydown", quandTouche);
    return () => window.removeEventListener("keydown", quandTouche);
  }, [chemin, routeur]);
  return null;
}
