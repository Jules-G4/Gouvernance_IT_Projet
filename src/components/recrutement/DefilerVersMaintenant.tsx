"use client";
/**
 * D-241 (R18) : à l'ouverture d'une grille horaire contenant aujourd'hui, la page défile jusqu'au trait « maintenant » (réduit-mouvement respecté).
 * Présentation seule : aucune donnée, aucune règle.
 */
import { useEffect } from "react";

export default function DefilerVersMaintenant() {
  useEffect(() => {
    const cible = document.querySelector<HTMLElement>("[data-maintenant]");
    if (!cible) return;
    const calme = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    cible.scrollIntoView({ block: "center", behavior: calme ? "auto" : "smooth" });
  }, []);
  return null;
}
