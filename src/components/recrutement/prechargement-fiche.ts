"use client";
/**
 * D-288 : fiche candidat instantanée. Préchargement au survol ou au focus d'une carte, et des fiches voisines (D-279),
 * en mode « aperçu » (aucun effet de bord côté serveur, droits contrôlés comme à l'ouverture).
 * Cache mémoire de l'onglet seulement, 60 s ; la fiche affichée depuis le cache est relue aussitôt en arrière-plan.
 */
import { actionFiche } from "@/app/(app)/recrutement/actions";

type Resultat = Awaited<ReturnType<typeof actionFiche>>;
const DUREE_MS = 60_000;
const cache = new Map<string, { quand: number; promesse: Promise<Resultat> }>();

export function prechargerFiche(id: string): void {
  const e = cache.get(id);
  if (e && Date.now() - e.quand < DUREE_MS) return;
  const promesse = actionFiche(id, true);
  promesse.catch(() => cache.delete(id)); // une panne n'est jamais mise en cache
  cache.set(id, { quand: Date.now(), promesse });
}

/** Résultat préchargé encore frais, ou null. Consommé : l'ouverture suivante relira le serveur. */
export function prendreFichePrechargee(id: string): Promise<Resultat> | null {
  const e = cache.get(id);
  cache.delete(id);
  return e && Date.now() - e.quand < DUREE_MS ? e.promesse : null;
}
