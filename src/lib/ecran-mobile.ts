"use client";
import { useSyncExternalStore } from "react";

const REQUETE = "(max-width: 1023px)";

/** true sous 1024 px (bascule ordinateur / téléphone, D-035, QJ-15). */
export function useEcranMobile(): boolean {
  return useSyncExternalStore(
    (rappel) => {
      const m = window.matchMedia(REQUETE);
      m.addEventListener("change", rappel);
      return () => m.removeEventListener("change", rappel);
    },
    () => window.matchMedia(REQUETE).matches,
    () => false,
  );
}
