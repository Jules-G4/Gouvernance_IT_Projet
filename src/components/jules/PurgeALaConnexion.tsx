"use client";
/**
 * Toutes les déconnexions (bouton, expiration d'inactivité, compte devenu inactif, session perdue) aboutissent à la page de connexion :
 * on y vide la mémoire locale de Jules (fil, questions récentes). Le jeton d'affichage change à la connexion suivante : filet de sécurité (D-101).
 */
import { useEffect } from "react";
import { purgerNavigateur } from "@/lib/assistant/memoire";

export default function PurgeALaConnexion() {
  useEffect(() => { purgerNavigateur(); }, []);
  return null;
}
