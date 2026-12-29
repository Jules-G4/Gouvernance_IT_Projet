"use client";
/**
 * Déconnexion automatique après 30 minutes sans action (D-038, QR-16).
 * D-712 : l'activité est partagée entre les onglets ; un onglet oublié ne ferme plus la session d'un onglet utilisé.
 * Complément de confort : le serveur (src/proxy.ts) applique la même règle à chaque demande.
 */
import { useEffect } from "react";
import { purgerNavigateur } from "@/lib/assistant/memoire";
import { CLE_ACTIVITE_ONGLETS, DUREE_INACTIVITE_MS, resteAvantDeconnexion } from "@/lib/session-constantes";

export default function GardeInactivite() {
  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout>;
    // localStorage peut être refusé (navigation privée) : on garde alors le minuteur de l'onglet seul.
    const lire = () => { try { return Number(localStorage.getItem(CLE_ACTIVITE_ONGLETS) ?? 0); } catch { return 0; } };
    const armer = (delai: number) => {
      clearTimeout(minuteur);
      minuteur = setTimeout(() => {
        const reste = resteAvantDeconnexion(lire(), Date.now());
        if (reste > 0) return armer(reste);
        purgerNavigateur(); // la mémoire de Jules ne survit pas à l'expiration de la session (D-101)
        window.location.assign("/deconnexion?motif=expiree");
      }, delai);
    };
    const relancer = () => {
      try { localStorage.setItem(CLE_ACTIVITE_ONGLETS, String(Date.now())); } catch { /* voir ci-dessus */ }
      armer(DUREE_INACTIVITE_MS);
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
