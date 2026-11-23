"use client";
/**
 * Raccourci global « / » ou Ctrl+K (Cmd+K sur Mac) depuis une page autre que l'accueil : met le curseur dans la barre de filtres de la page s'il y en a une (ANO-FIL-04), sinon renvoie à l'accueil,
 * curseur dans la recherche (Palier 1, Q3). Sur l'accueil, c'est la barre de recherche elle-même qui réagit.
 * Inactif dans un champ de saisie, une zone de texte ou un champ modifiable ; n'est pas monté pour la vue Collaborateur.
 */
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { cibleDepuisEvenement, estRaccourciRecherche, marquerFocusRecherche, SELECTEUR_BARRE_FILTRES } from "@/lib/raccourci-recherche";

export default function RaccourciRecherche() {
  const chemin = usePathname() ?? "/";
  const routeur = useRouter();
  useEffect(() => {
    if (chemin === "/") return;
    const quandTouche = (e: KeyboardEvent) => {
      if (!estRaccourciRecherche(e, cibleDepuisEvenement(e.target))) return;
      e.preventDefault();
      // ANO-FIL-04 : une barre de filtres sur la page (recrutement) prend le curseur ; sinon, la recherche de l'accueil comme avant
      const barre = document.querySelector<HTMLInputElement>(SELECTEUR_BARRE_FILTRES);
      if (barre) { barre.focus(); return; }
      marquerFocusRecherche();
      routeur.push("/");
    };
    window.addEventListener("keydown", quandTouche);
    return () => window.removeEventListener("keydown", quandTouche);
  }, [chemin, routeur]);
  return null;
}
