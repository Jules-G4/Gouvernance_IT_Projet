"use client";
/**
 * Déconnexion automatique après 30 minutes sans action (D-038, QR-16).
 * Complément de confort : le serveur (src/proxy.ts) applique la même règle à chaque demande.
 */
import { useEffect } from "react";
import { purgerNavigateur } from "@/lib/assistant/memoire";
import { DUREE_INACTIVITE_MS } from "@/lib/session-constantes";

export default function GardeInactivite() {
  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout>;
    const relancer = () => {
      clearTimeout(minuteur);
      minuteur = setTimeout(() => {
        purgerNavigateur(); // la mémoire de Jules ne survit pas à l'expiration de la session (D-101)
        window.location.assign("/deconnexion?motif=expiree");
      }, DUREE_INACTIVITE_MS);
    };
    const evenements = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    evenements.forEach((e) => window.addEventListener(e, relancer, { passive: true }));
    relancer();
    return () => {
      clearTimeout(minuteur);
      evenements.forEach((e) => window.removeEventListener(e, relancer));
    };
  }, []);
  return null;
}
